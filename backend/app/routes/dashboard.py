from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..database import get_db
from ..models import Transaction, Contact, TransactionType
from ..schemas import DashboardResponse, TransactionResponse

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)):
    """Get aggregate dashboard stats."""

    gave_total = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(Transaction.type == TransactionType.GAVE)
        .scalar()
    )
    received_total = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(Transaction.type == TransactionType.RECEIVED)
        .scalar()
    )

    total_receivable = round(float(gave_total), 2)
    total_payable = round(float(received_total), 2)
    net_balance = round(total_receivable - total_payable, 2)

    total_contacts = db.query(func.count(Contact.id)).scalar()

    recent = (
        db.query(Transaction)
        .order_by(Transaction.date.desc())
        .limit(10)
        .all()
    )

    recent_responses = [
        TransactionResponse(
            id=t.id,
            contact_id=t.contact_id,
            contact_name=t.contact.name if t.contact else None,
            type=t.type,
            amount=t.amount,
            category=t.category,
            notes=t.notes,
            date=t.date,
            attachment_url=t.attachment_url,
            location=t.location,
            is_settled=t.is_settled,
            created_at=t.created_at,
        )
        for t in recent
    ]

    return DashboardResponse(
        total_receivable=total_receivable,
        total_payable=total_payable,
        net_balance=net_balance,
        total_contacts=total_contacts,
        recent_transactions=recent_responses,
    )