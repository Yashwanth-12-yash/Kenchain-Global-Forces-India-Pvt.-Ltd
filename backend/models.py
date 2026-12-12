from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Enquiry(Base):
    __tablename__ = "enquiries"

    id = Column(Integer, primary_key=True, index=True)
    reference_id = Column(String(32), unique=True, nullable=False, index=True)
    enquiry_type = Column(String(24), nullable=False, default="RFQ")  # RFQ | CONTACT
    customer_name = Column(String(120), nullable=False)
    company_name = Column(String(160), nullable=True)
    email = Column(String(160), nullable=False, index=True)
    phone = Column(String(40), nullable=False)
    division = Column(String(140), nullable=False, index=True)
    subject = Column(String(200), nullable=True)
    requirement = Column(Text, nullable=False)
    estimated_budget = Column(String(80), nullable=True)
    expected_timeline = Column(String(80), nullable=True)
    document_filename = Column(String(255), nullable=True)
    document_path = Column(String(500), nullable=True)
    status = Column(String(40), nullable=False, default="Submitted", index=True)
    latest_update = Column(
        String(300),
        nullable=False,
        default="Enquiry received and queued for division review.",
    )
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    history = relationship(
        "EnquiryStatusHistory",
        back_populates="enquiry",
        cascade="all, delete-orphan",
        order_by="EnquiryStatusHistory.created_at.asc()",
    )


class EnquiryStatusHistory(Base):
    __tablename__ = "enquiry_status_history"

    id = Column(Integer, primary_key=True, index=True)
    enquiry_id = Column(Integer, ForeignKey("enquiries.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(String(40), nullable=False)
    note = Column(Text, nullable=False)
    updated_by = Column(String(100), nullable=False, default="System")
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    enquiry = relationship("Enquiry", back_populates="history")


class CareerApplication(Base):
    __tablename__ = "career_applications"

    id = Column(Integer, primary_key=True, index=True)
    reference_id = Column(String(32), unique=True, nullable=False, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(160), nullable=False, index=True)
    phone = Column(String(40), nullable=False)
    position = Column(String(160), nullable=False, index=True)
    experience = Column(String(60), nullable=False, default="1–2 years")
    message = Column(Text, nullable=True)
    resume_filename = Column(String(255), nullable=False)
    resume_path = Column(String(500), nullable=False)
    status = Column(String(40), nullable=False, default="Submitted", index=True)
    latest_update = Column(
        String(300),
        nullable=False,
        default="Application received and logged with Kenchain Talent Desk.",
    )
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    history = relationship(
        "CareerStatusHistory",
        back_populates="application",
        cascade="all, delete-orphan",
        order_by="CareerStatusHistory.created_at.asc()",
    )


class CareerStatusHistory(Base):
    __tablename__ = "career_status_history"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(
        Integer, ForeignKey("career_applications.id", ondelete="CASCADE"), nullable=False, index=True
    )
    status = Column(String(40), nullable=False)
    note = Column(Text, nullable=False)
    updated_by = Column(String(100), nullable=False, default="System")
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    application = relationship("CareerApplication", back_populates="history")


class KnowledgeChunk(Base):
    __tablename__ = "knowledge_chunks"

    id = Column(Integer, primary_key=True, index=True)
    source_doc = Column(String(140), nullable=False, index=True)
    chunk_index = Column(Integer, nullable=False)
    title = Column(String(180), nullable=False)
    content = Column(Text, nullable=False)
    embedding_json = Column(Text, nullable=False)
    embedding_provider = Column(String(40), nullable=False, default="local-tfidf")
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(64), nullable=False, index=True)
    role = Column(String(20), nullable=False)  # user | assistant
    content = Column(Text, nullable=False)
    sources_json = Column(Text, nullable=True)
    mode = Column(String(40), nullable=False, default="rag-demo")
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
