from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import ChatSession, TriageAssessment
from routes.auth import get_staff_from_token, verify_receptionist_token
from schemas import AssessmentResponse, MessageResponse, PatientResponse, ReviewUpdate

router = APIRouter(
    prefix="/api/dashboard",
    tags=["dashboard"],
    dependencies=[Depends(verify_receptionist_token)],
)

SEVERITY_ORDER = ["Emergency", "Urgent", "Severe", "Medium", "Low"]


def _current_staff(authorization: str = Header(None), db: Session = Depends(get_db)):
    return get_staff_from_token(authorization, db)


def _build_case(session: ChatSession) -> dict:
    return {
        "session_id": session.id,
        "patient": PatientResponse.model_validate(session.patient).model_dump(),
        "assessment": AssessmentResponse.model_validate(session.assessment).model_dump(),
        "messages": [MessageResponse.model_validate(m).model_dump() for m in session.messages],
    }


@router.get("/cases")
def get_all_cases(db: Session = Depends(get_db)):
    sessions = (
        db.query(ChatSession)
        .join(TriageAssessment, ChatSession.id == TriageAssessment.session_id)
        .filter(ChatSession.status == "completed")
        .order_by(ChatSession.created_at.desc())
        .all()
    )

    grouped: dict[str, list] = {level: [] for level in SEVERITY_ORDER}
    for session in sessions:
        level = session.assessment.severity
        if level in grouped:
            grouped[level].append(_build_case(session))

    return {
        "grouped": grouped,
        "total": sum(len(v) for v in grouped.values()),
        "severity_counts": {k: len(v) for k, v in grouped.items()},
    }


@router.get("/cases/{session_id}")
def get_case(session_id: int, db: Session = Depends(get_db)):
    session = (
        db.query(ChatSession)
        .filter(ChatSession.id == session_id, ChatSession.status == "completed")
        .first()
    )
    if not session or not session.assessment:
        raise HTTPException(status_code=404, detail="Case not found")
    return _build_case(session)


@router.patch("/cases/{session_id}/review")
def update_case_review(
    session_id: int,
    body: ReviewUpdate,
    db: Session = Depends(get_db),
    staff=Depends(_current_staff),
):
    assessment = db.query(TriageAssessment).filter(
        TriageAssessment.session_id == session_id
    ).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    if body.reviewed is not None:
        assessment.reviewed = body.reviewed
        if body.reviewed and not assessment.reviewed_at:
            assessment.reviewed_at = datetime.now(timezone.utc)
            assessment.reviewed_by_id = staff.id
        elif not body.reviewed:
            assessment.reviewed_at = None
            assessment.reviewed_by_id = None

    if body.appointment_scheduled is not None:
        assessment.appointment_scheduled = body.appointment_scheduled

    if body.appointment_date is not None:
        try:
            # Parse ISO date string from frontend datetime-local input
            dt_str = body.appointment_date
            if dt_str:
                assessment.appointment_date = datetime.fromisoformat(dt_str)
            else:
                assessment.appointment_date = None
        except ValueError:
            raise HTTPException(status_code=422, detail="Invalid appointment_date format")

    if body.appointment_notes is not None:
        assessment.appointment_notes = body.appointment_notes

    if body.receptionist_notes is not None:
        assessment.receptionist_notes = body.receptionist_notes

    db.commit()
    db.refresh(assessment)
    return AssessmentResponse.model_validate(assessment)


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    total = db.query(TriageAssessment).count()
    unreviewed = db.query(TriageAssessment).filter(TriageAssessment.reviewed == False).count()
    emergency = db.query(TriageAssessment).filter(TriageAssessment.severity == "Emergency").count()
    urgent = db.query(TriageAssessment).filter(TriageAssessment.severity == "Urgent").count()
    appt_scheduled = db.query(TriageAssessment).filter(TriageAssessment.appointment_scheduled == True).count()

    return {
        "total_cases": total,
        "unreviewed": unreviewed,
        "emergency_count": emergency,
        "urgent_count": urgent,
        "appointments_scheduled": appt_scheduled,
    }
