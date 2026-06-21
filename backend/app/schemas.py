from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List
from .models import TransactionType, TransactionCategory


# ─── Contact Schemas ───

class ContactCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    phone: str = Field(default="", max_length=20)
    avatar_url: str = Field(default="", max_length=500)
    notes: str = Field(default="")


class ContactResponse(BaseModel):
    id: int
    name: str
    phone: str
    avatar_url: str
    notes: str
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Transaction Schemas ───

class TransactionCreate(BaseModel):
    contact_id: int
    type: TransactionType
    amount: float = Field(..., gt=0)
    category: TransactionCategory = TransactionCategory.OTHER
    notes: str = ""
    date: Optional[datetime] = None
    attachment_url: str = ""
    location: str = ""


class TransactionResponse(BaseModel):
    id: int
    contact_id: int
    contact_name: Optional[str] = None
    type: TransactionType
    amount: float
    category: TransactionCategory
    notes: str
    date: datetime
    attachment_url: str
    location: str
    is_settled: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Contact Detail (with stats) ───

class ContactStats(BaseModel):
    total_gave: float = 0.0
    total_received: float = 0.0
    pending: float = 0.0
    total_transactions: int = 0
    last_activity_days_ago: Optional[int] = None
    trust_score: Optional[float] = None
    avg_repayment_days: Optional[float] = None


class ContactDetailResponse(BaseModel):
    id: int
    name: str
    phone: str
    avatar_url: str
    notes: str
    stats: ContactStats
    transactions: List[TransactionResponse] = []

    class Config:
        from_attributes = True


# ─── Dashboard Schemas ───

class DashboardResponse(BaseModel):
    total_receivable: float
    total_payable: float
    net_balance: float
    total_contacts: int
    recent_transactions: List[TransactionResponse] = []


# ─── Trust Score ───

class TrustScoreResponse(BaseModel):
    contact_id: int
    score: float
    avg_repayment_days: float
    total_transactions: int
    missed_payments: int
    last_calculated: datetime

    class Config:
        from_attributes = True