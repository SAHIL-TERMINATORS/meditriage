import json

from fastapi import APIRouter, Depends, Header, HTTPException, status
from google.genai import errors as genai_errors
from sqlalchemy.orm import Session

from database import get_db
from models import ChatMessage, ChatSession, TriageAssessment
from routes.auth import get_current_patient
from schemas import ChatResponse, MessageRequest, MessageResponse, SessionResponse
from services.gemini_service import (
    generate_initial_greeting,
    get_ai_response,
    parse_triage_assessment,
    strip_assessment_block,
)

router = APIRouter(prefix="/api/chat", tags=["chat"])


def _auth(authorization: str = Header(None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization header missing")
    token = authorization.split(" ", 1)[1]
    return get_current_patient(token, db)


@router.post("/sessions", response_model=SessionResponse, status_code=201)
def create_session(
    db: Session = Depends(get_db),
    current_patient=Depends(_auth),
):
    session = ChatSession(patient_id=current_patient.id)
    db.add(session)
    db.flush()

    greeting_text = generate_initial_greeting(current_patient)
    greeting_msg = ChatMessage(
        session_id=session.id,
        role="assistant",
        content=greeting_text,
    )
    db.add(greeting_msg)
    db.commit()
    db.refresh(session)
    return session


@router.get("/sessions/{session_id}", response_model=SessionResponse)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_patient=Depends(_auth),
):
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.patient_id == current_patient.id,
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.post("/sessions/{session_id}/messages", response_model=ChatResponse)
def send_message(
    session_id: int,
    body: MessageRequest,
    db: Session = Depends(get_db),
    current_patient=Depends(_auth),
):
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.patient_id == current_patient.id,
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.status == "completed":
        raise HTTPException(status_code=400, detail="This triage session is already complete")

    # Save patient message
    patient_msg = ChatMessage(session_id=session.id, role="patient", content=body.content)
    db.add(patient_msg)
    db.flush()

    # Fetch history BEFORE this message (excludes the one we just added)
    history = (
        db.query(ChatMessage)
        .filter(ChatMessage.session_id == session.id, ChatMessage.id != patient_msg.id)
        .order_by(ChatMessage.id)
        .all()
    )

    # Get AI response
    try:
        ai_text = get_ai_response(current_patient, history, body.content)
    except genai_errors.ClientError as e:
        db.rollback()
        if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
            raise HTTPException(
                status_code=429,
                detail="AI service is rate-limited. Please wait a few seconds and try again.",
            )
        raise HTTPException(status_code=502, detail=f"AI service error: {str(e)[:200]}")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=502, detail=f"AI service unavailable: {str(e)[:200]}")

    # Check for triage assessment
    assessment_data = parse_triage_assessment(ai_text)
    display_text = strip_assessment_block(ai_text) if assessment_data else ai_text

    # Save AI message (cleaned for display)
    ai_msg = ChatMessage(session_id=session.id, role="assistant", content=display_text)
    db.add(ai_msg)

    result_assessment = None
    if assessment_data:
        triage = TriageAssessment(
            session_id=session.id,
            patient_id=current_patient.id,
            severity=assessment_data["severity"],
            reason=assessment_data.get("reason", ""),
            symptoms_identified=json.dumps(assessment_data.get("symptoms_identified", [])),
            rationale=assessment_data.get("rationale", ""),
        )
        db.add(triage)
        session.status = "completed"
        result_assessment = assessment_data

    db.commit()
    db.refresh(ai_msg)

    return ChatResponse(
        message=MessageResponse.model_validate(ai_msg),
        assessment=result_assessment,
        session_complete=assessment_data is not None,
    )


@router.get("/sessions", response_model=list[SessionResponse])
def list_sessions(
    db: Session = Depends(get_db),
    current_patient=Depends(_auth),
):
    sessions = (
        db.query(ChatSession)
        .filter(ChatSession.patient_id == current_patient.id)
        .order_by(ChatSession.created_at.desc())
        .all()
    )
    return sessions
