from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Header, HTTPException, status
from jose import jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from config import ACCESS_TOKEN_EXPIRE_MINUTES, ALGORITHM, SECRET_KEY
from database import get_db
from models import Patient, Staff
from schemas import (PatientLogin, PatientRegister, PatientResponse,
                     StaffLogin, StaffToken, Token)

router = APIRouter(prefix="/api/auth", tags=["auth"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(data: dict) -> str:
    payload = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload["exp"] = expire
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# ── Patient auth helpers ──────────────────────────────────────────────────────

def get_current_patient(token: str, db: Session) -> Patient:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], options={"verify_sub": False})
        if payload.get("role") != "patient":
            raise HTTPException(status_code=401, detail="Not a patient token")
        patient_id = int(payload["sub"])
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=401, detail="Patient not found")
    return patient


# ── Staff auth helpers ────────────────────────────────────────────────────────

def _decode_staff(token: str) -> dict:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], options={"verify_sub": False})
        if payload.get("role") not in ("receptionist", "admin"):
            raise HTTPException(status_code=403, detail="Not a staff token")
        return payload
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid staff token")


def verify_staff_token(authorization: str = Header(None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Staff authentication required")
    return _decode_staff(authorization.split(" ", 1)[1])


def verify_receptionist_token(authorization: str = Header(None)) -> dict:
    payload = verify_staff_token(authorization)
    if payload.get("role") not in ("receptionist", "admin"):
        raise HTTPException(status_code=403, detail="Receptionist or admin access required")
    return payload


def verify_admin_token(authorization: str = Header(None)) -> dict:
    payload = verify_staff_token(authorization)
    if payload.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return payload


def get_staff_from_token(authorization: str, db: Session) -> Staff:
    payload = verify_staff_token(authorization)
    staff = db.query(Staff).filter(Staff.id == int(payload["sub"])).first()
    if not staff or not staff.is_active:
        raise HTTPException(status_code=401, detail="Staff account inactive or not found")
    return staff


# ── Patient endpoints ─────────────────────────────────────────────────────────

@router.post("/register", response_model=Token, status_code=201)
def register(data: PatientRegister, db: Session = Depends(get_db)):
    if db.query(Patient).filter(Patient.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    patient = Patient(
        name=data.name, email=data.email,
        password_hash=hash_password(data.password),
        age=data.age, gender=data.gender,
        existing_conditions=data.existing_conditions or "",
        medical_history=data.medical_history or "",
        allergies=data.allergies or "",
        current_medications=data.current_medications or "",
    )
    db.add(patient)
    db.commit()
    db.refresh(patient)

    token = create_access_token({"sub": patient.id, "role": "patient"})
    return Token(access_token=token, patient_id=patient.id, patient_name=patient.name)


@router.post("/login", response_model=Token)
def patient_login(data: PatientLogin, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.email == data.email).first()
    if not patient or not verify_password(data.password, patient.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": patient.id, "role": "patient"})
    return Token(access_token=token, patient_id=patient.id, patient_name=patient.name)


# ── Staff endpoints ───────────────────────────────────────────────────────────

@router.post("/staff-login", response_model=StaffToken)
def staff_login(data: StaffLogin, db: Session = Depends(get_db)):
    staff = db.query(Staff).filter(Staff.username == data.username).first()
    if not staff or not verify_password(data.password, staff.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    if not staff.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")

    token = create_access_token({"sub": staff.id, "role": staff.role})
    return StaffToken(
        access_token=token,
        staff_id=staff.id,
        staff_name=staff.name,
        role=staff.role,
    )
