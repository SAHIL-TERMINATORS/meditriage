from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr


# ── Auth ──────────────────────────────────────────────────────────────────────

class PatientRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    age: Optional[int] = None
    gender: Optional[str] = None
    existing_conditions: Optional[str] = ""
    medical_history: Optional[str] = ""
    allergies: Optional[str] = ""
    current_medications: Optional[str] = ""


class PatientLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    patient_id: int
    patient_name: str


class PatientResponse(BaseModel):
    id: int
    name: str
    email: str
    age: Optional[int]
    gender: Optional[str]
    existing_conditions: Optional[str]
    medical_history: Optional[str]
    allergies: Optional[str]
    current_medications: Optional[str]

    model_config = {"from_attributes": True}


# ── Chat ──────────────────────────────────────────────────────────────────────

class MessageRequest(BaseModel):
    content: str


class MessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class SessionResponse(BaseModel):
    id: int
    patient_id: int
    status: str
    messages: List[MessageResponse] = []
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatResponse(BaseModel):
    message: MessageResponse
    assessment: Optional[dict] = None
    session_complete: bool = False


# ── Dashboard ─────────────────────────────────────────────────────────────────

class AssessmentResponse(BaseModel):
    id: int
    session_id: int
    patient_id: int
    severity: str
    reason: str
    symptoms_identified: str
    rationale: str
    reviewed: bool
    appointment_scheduled: bool
    receptionist_notes: str
    created_at: datetime

    model_config = {"from_attributes": True}


class CaseResponse(BaseModel):
    session_id: int
    patient: PatientResponse
    assessment: AssessmentResponse
    messages: List[MessageResponse] = []

    model_config = {"from_attributes": True}


class ReviewUpdate(BaseModel):
    reviewed: Optional[bool] = None
    appointment_scheduled: Optional[bool] = None
    receptionist_notes: Optional[str] = None
