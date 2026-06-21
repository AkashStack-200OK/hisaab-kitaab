from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum

from .database import Base


class TransactionType(str, enum.Enum):
    GAVE = "gave"
    RECEIVED = "received"


class TransactionCategory(str, enum.Enum):
    FOOD = "Food"
    TRIP = "Trip"
    EMERGENCY = "Emergency"
    RENT = "Rent"
    FUEL = "Fuel"
    SHOPPING = "Shopping"
    MEDICAL = "Medical"
    LOAN = "Loan"
    GIFT = "Gift"
    OTHER = "Other"


class Contact(Base):
    __tablename__ = "contacts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    phone = Column(String(20), default="")
    avatar_url = Column(String(500), default="")
    notes = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    transactions = relationship("Transaction", back_populates="contact", cascade="all, delete-orphan")
    trust_score = relationship("TrustScore", back_populates="contact", uselist=False, cascade="all, delete-orphan")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    contact_id = Column(Integer, ForeignKey("contacts.id", ondelete="CASCADE"), nullable=False)
    type = Column(SQLEnum(TransactionType), nullable=False)
    amount = Column(Float, nullable=False)
    category = Column(SQLEnum(TransactionCategory), default=TransactionCategory.OTHER)
    notes = Column(Text, default="")
    date = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    attachment_url = Column(String(500), default="")
    location = Column(String(300), default="")
    is_settled = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    contact = relationship("Contact", back_populates="transactions")


class TrustScore(Base):
    __tablename__ = "trust_scores"

    id = Column(Integer, primary_key=True, index=True)
    contact_id = Column(Integer, ForeignKey("contacts.id", ondelete="CASCADE"), unique=True, nullable=False)
    score = Column(Float, default=50.0)
    avg_repayment_days = Column(Float, default=0.0)
    total_transactions = Column(Integer, default=0)
    missed_payments = Column(Integer, default=0)
    last_calculated = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    contact = relationship("Contact", back_populates="trust_score")