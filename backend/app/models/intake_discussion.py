import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB

from app.core.database import Base


class IntakeDiscussionEntry(Base):
    __tablename__ = "intake_discussion_entries"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    intake_id = Column(String(36), ForeignKey("intakes.id", ondelete="CASCADE"), nullable=False, index=True)
    integration_connection_id = Column(String(36), ForeignKey("integration_connections.id", ondelete="SET NULL"), nullable=True, index=True)
    product_id = Column(Integer, nullable=False, index=True)

    source = Column(String(40), nullable=False, default="azure_devops", index=True)
    entry_type = Column(String(40), nullable=False, default="comment", index=True)
    external_comment_id = Column(String(100), nullable=True, index=True)
    author_name = Column(String(200), nullable=True)
    author_email = Column(String(200), nullable=True)
    content = Column(Text, nullable=False)
    published_at = Column(DateTime, nullable=True)
    synced_at = Column(DateTime, nullable=True)
    raw_payload = Column(JSONB, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
