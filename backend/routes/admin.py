from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Staff, TriageAssessment
from routes.auth import hash_password, verify_admin_token, get_staff_from_token
from schemas import StaffCreate, StaffResponse, StaffUpdate

router = APIRouter(
    prefix="/api/admin",
    tags=["admin"],
    dependencies=[Depends(verify_admin_token)],
)


def _current_admin(authorization: str = Header(None), db: Session = Depends(get_db)):
    return get_staff_from_token(authorization, db)


# ── Staff management ──────────────────────────────────────────────────────────

@router.get("/staff", response_model=list[StaffResponse])
def list_staff(db: Session = Depends(get_db)):
    return db.query(Staff).order_by(Staff.created_at.desc()).all()


@router.post("/staff", response_model=StaffResponse, status_code=201)
def create_staff(
    data: StaffCreate,
    db: Session = Depends(get_db),
    admin=Depends(_current_admin),
):
    if db.query(Staff).filter(Staff.username == data.username).first():
        raise HTTPException(status_code=400, detail="Username already taken")
    if db.query(Staff).filter(Staff.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    if data.role not in ("receptionist", "admin"):
        raise HTTPException(status_code=400, detail="Role must be 'receptionist' or 'admin'")

    staff = Staff(
        name=data.name,
        username=data.username,
        email=data.email,
        password_hash=hash_password(data.password),
        role=data.role,
        created_by_id=admin.id,
    )
    db.add(staff)
    db.commit()
    db.refresh(staff)
    return staff


@router.patch("/staff/{staff_id}", response_model=StaffResponse)
def update_staff(
    staff_id: int,
    data: StaffUpdate,
    db: Session = Depends(get_db),
    admin=Depends(_current_admin),
):
    staff = db.query(Staff).filter(Staff.id == staff_id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")

    if data.name is not None:
        staff.name = data.name
    if data.email is not None:
        staff.email = data.email
    if data.password is not None:
        staff.password_hash = hash_password(data.password)
    if data.is_active is not None:
        staff.is_active = data.is_active

    db.commit()
    db.refresh(staff)
    return staff


@router.delete("/staff/{staff_id}", status_code=204)
def delete_staff(
    staff_id: int,
    db: Session = Depends(get_db),
    admin=Depends(_current_admin),
):
    staff = db.query(Staff).filter(Staff.id == staff_id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")
    if staff.role == "admin" and db.query(Staff).filter(Staff.role == "admin", Staff.is_active == True).count() <= 1:
        raise HTTPException(status_code=400, detail="Cannot delete the last active admin")
    db.delete(staff)
    db.commit()


@router.get("/stats")
def admin_stats(db: Session = Depends(get_db)):
    total_staff = db.query(Staff).count()
    active_receptionists = db.query(Staff).filter(Staff.role == "receptionist", Staff.is_active == True).count()
    admins = db.query(Staff).filter(Staff.role == "admin").count()
    total_cases = db.query(TriageAssessment).count()

    return {
        "total_staff": total_staff,
        "active_receptionists": active_receptionists,
        "admins": admins,
        "total_cases": total_cases,
    }
