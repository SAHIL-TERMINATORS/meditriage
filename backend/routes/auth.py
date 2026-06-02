from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from jose import jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from config import ACCESS_TOKEN_EXPIRE_MINUTES, ALGORITHM, SECRET_KEY
from database import get_db
from models import Patient
from schemas import PatientLogin, PatientRegister, PatientResponse, Token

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


def get_current_patient(token: str, db: Session) -> Patient:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        patient_id: int = payload.get("sub")
        if patient_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Patient not found")
    return patient


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(data: PatientRegister, db: Session = Depends(get_db)):
    if db.query(Patient).filter(Patient.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    patient = Patient(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        age=data.age,
        gender=data.gender,
        existing_conditions=data.existing_conditions or "",
        medical_history=data.medical_history or "",
        allergies=data.allergies or "",
        current_medications=data.current_medications or "",
    )
    db.add(patient)
    db.commit()
    db.refresh(patient)

    token = create_access_token({"sub": patient.id})
    return Token(access_token=token, patient_id=patient.id, patient_name=patient.name)


@router.post("/login", response_model=Token)
def login(data: PatientLogin, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.email == data.email).first()
    if not patient or not verify_password(data.password, patient.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": patient.id})
    return Token(access_token=token, patient_id=patient.id, patient_name=patient.name)


@router.get("/me", response_model=PatientResponse)
def get_me(token: str, db: Session = Depends(get_db)):
    return get_current_patient(token, db)
