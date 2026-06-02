from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr


# ── Staff ─────────────────────────────────────────────────────────────────────

class StaffLogin(BaseModel):
    username: str
    password: str


class StaffToken(BaseModel):
    access_token: str
    token_type: str = "bearer"
    staff_id: int
    staff_name: str
    role: str


class StaffCreate(BaseModel):
    name: str
    username: str
    email: EmailStr
    password: str
    role: str = "receptionist"  # "receptionist" | "admin"


class StaffResponse(BaseModel):
    id: int
    name: str
    username: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class StaffUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None


# ── Patient Auth ──────────────────────────────────────────────────────────────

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
    reviewed_at: Optional[datetime]
    reviewed_by: Optional[StaffResponse]
    appointment_scheduled: bool
    appointment_date: Optional[datetime]
    appointment_notes: str
    receptionist_notes: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ReviewUpdate(BaseModel):
    reviewed: Optional[bool] = None
    appointment_scheduled: Optional[bool] = None
    appointment_date: Optional[str] = None   # ISO datetime string from frontend
    appointment_notes: Optional[str] = None
    receptionist_notes: Optional[str] = None
