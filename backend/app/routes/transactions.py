from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime, timezone

from ..database import get_db
from ..models import Transaction as TransactionModel, Contact, TrustScore, TransactionType
from ..schemas import TransactionCreate, TransactionResponse

router = APIRouter(prefix="/api/transactions", tags=["transactions"])


def _enrich_transaction(txn: TransactionModel) -> TransactionResponse:
    """Helper to build a response with contact name."""
    contact_name = txn.contact.name if txn.contact else None
    return TransactionResponse(
        id=txn.id,
        contact_id=txn.contact_id,
        contact_name=contact_name,
        type=txn.type,
        amount=txn.amount,
        category=txn.category,
        notes=txn.notes,
        date=txn.date,
        attachment_url=txn.attachment_url,
        location=txn.location,
        is_settled=txn.is_settled,
        created_at=txn.created_at,
    )


@router.get("", response_model=List[TransactionResponse])
def list_transactions(
    page: int = Query(default=1, ge=1),
    per_page: int = Query(default=20, ge=1, le=100),
    contact_id: int = Query(default=None),
    type: TransactionType = Query(default=None),
    db: Session = Depends(get_db),
):
    """List all transactions with pagination and optional filters."""
    query = db.query(TransactionModel)

    if contact_id is not None:
        query = query.filter(TransactionModel.contact_id == contact_id)
    if type is not None:
        query = query.filter(TransactionModel.type == type)

    offset = (page - 1) * per_page
    txns = (
        query.order_by(TransactionModel.date.desc())
        .offset(offset)
        .limit(per_page)
        .all()
    )
    return [_enrich_transaction(t) for t in txns]


@router.post("", response_model=TransactionResponse, status_code=201)
def create_transaction(body: TransactionCreate, db: Session = Depends(get_db)):
    """Create a new transaction and update trust score."""
    contact = db.query(Contact).filter(Contact.id == body.contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")

    transaction_date = body.date if body.date else datetime.now(timezone.utc)

    txn = TransactionModel(
        contact_id=body.contact_id,
        type=body.type,
        amount=body.amount,
        category=body.category,
        notes=body.notes,
        date=transaction_date,
        attachment_url=body.attachment_url,
        location=body.location,
    )
    db.add(txn)
    db.flush()

    # Update trust score
    trust = db.query(TrustScore).filter(
        TrustScore.contact_id == body.contact_id
    ).first()
    if trust:
        total_txns = (
            db.query(func.count(TransactionModel.id))
            .filter(TransactionModel.contact_id == body.contact_id)
            .scalar()
        )
        trust.total_transactions = total_txns

        # Simple trust heuristic:
        # - Receiving back money (RECEIVED) improves trust
        # - Each txn adds small weight
        if body.type == TransactionType.RECEIVED:
            trust.score = min(100, trust.score + 2)
        trust.score = min(100, trust.score + 0.5)
        trust.last_calculated = datetime.now(timezone.utc)

    db.commit()
    db.refresh(txn)
    return _enrich_transaction(txn)


@router.get("/{transaction_id}", response_model=TransactionResponse)
def get_transaction(transaction_id: int, db: Session = Depends(get_db)):
    """Get a single transaction."""
    txn = db.query(TransactionModel).filter(TransactionModel.id == transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return _enrich_transaction(txn)


@router.delete("/{transaction_id}", status_code=204)
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    """Delete a transaction."""
    txn = db.query(TransactionModel).filter(TransactionModel.id == transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(txn)
    db.commit()
    return None