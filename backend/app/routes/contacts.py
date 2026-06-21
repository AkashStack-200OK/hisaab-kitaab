from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from typing import List
from datetime import datetime, timezone

from ..database import get_db
from ..models import Contact, Transaction, TrustScore, TransactionType
from ..schemas import (
    ContactCreate,
    ContactResponse,
    ContactDetailResponse,
    ContactStats,
    TransactionResponse,
)

router = APIRouter(prefix="/api/contacts", tags=["contacts"])


@router.get("", response_model=List[ContactResponse])
def list_contacts(
    search: str = Query(default="", max_length=200),
    db: Session = Depends(get_db),
):
    """List all contacts with optional name search."""
    query = db.query(Contact)
    if search:
        query = query.filter(Contact.name.ilike(f"%{search}%"))
    return query.order_by(Contact.name).all()


@router.post("", response_model=ContactResponse, status_code=201)
def create_contact(body: ContactCreate, db: Session = Depends(get_db)):
    """Create a new contact. Initial trust score auto-generated."""
    contact = Contact(
        name=body.name,
        phone=body.phone,
        avatar_url=body.avatar_url,
        notes=body.notes,
    )
    db.add(contact)
    db.flush()  # get contact.id

    # Create default trust score entry
    ts = TrustScore(contact_id=contact.id, score=50.0)
    db.add(ts)
    db.commit()
    db.refresh(contact)
    return contact


@router.get("/{contact_id}", response_model=ContactDetailResponse)
def get_contact_detail(contact_id: int, db: Session = Depends(get_db)):
    """Get a single contact with stats and transaction history."""
    contact = db.query(Contact).filter(Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")

    # Aggregate stats
    gave_total = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.contact_id == contact_id,
            Transaction.type == TransactionType.GAVE,
        )
        .scalar()
    )
    received_total = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.contact_id == contact_id,
            Transaction.type == TransactionType.RECEIVED,
        )
        .scalar()
    )

    pending = round(gave_total - received_total, 2)
    total_txns = (
        db.query(func.count(Transaction.id))
        .filter(Transaction.contact_id == contact_id)
        .scalar()
    )

    # Last activity
    last_txn = (
        db.query(Transaction)
        .filter(Transaction.contact_id == contact_id)
        .order_by(Transaction.date.desc())
        .first()
    )
    days_ago = None
    if last_txn:
        delta = datetime.now(timezone.utc) - last_txn.date
        days_ago = delta.days

    trust = db.query(TrustScore).filter(TrustScore.contact_id == contact_id).first()

    stats = ContactStats(
        total_gave=round(float(gave_total), 2),
        total_received=round(float(received_total), 2),
        pending=pending,
        total_transactions=total_txns,
        last_activity_days_ago=days_ago,
        trust_score=trust.score if trust else None,
        avg_repayment_days=trust.avg_repayment_days if trust else None,
    )

    # Recent transactions for this contact
    txns = (
        db.query(Transaction)
        .filter(Transaction.contact_id == contact_id)
        .order_by(Transaction.date.desc())
        .limit(50)
        .all()
    )
    txn_responses = [
        TransactionResponse(
            id=t.id,
            contact_id=t.contact_id,
            contact_name=contact.name,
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
        for t in txns
    ]

    return ContactDetailResponse(
        id=contact.id,
        name=contact.name,
        phone=contact.phone,
        avatar_url=contact.avatar_url,
        notes=contact.notes,
        stats=stats,
        transactions=txn_responses,
    )


@router.delete("/{contact_id}", status_code=204)
def delete_contact(contact_id: int, db: Session = Depends(get_db)):
    """Delete a contact and all associated transactions."""
    contact = db.query(Contact).filter(Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    db.delete(contact)
    db.commit()
    return None