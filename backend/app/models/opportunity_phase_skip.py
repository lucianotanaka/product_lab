from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from app.core.database import Base


class OppPhaseSkip(Base):
    """Registra fases do Opportunity Journey dispensadas intencionalmente."""
    __tablename__ = "opportunity_phase_skips"

    id              = Column(String(36), primary_key=True)
    opportunity_id  = Column(String(36), ForeignKey("opportunities.id", ondelete="CASCADE"), nullable=False, index=True)
    phase           = Column(String(30), nullable=False)   # discover | understand | learn | explore | experiment | validate | evaluate | decide | promotion_gate
    skipped_at      = Column(DateTime, default=datetime.utcnow, nullable=False)
    skipped_by      = Column(String(200), nullable=True)
    reason          = Column(Text, nullable=True)
    reverted_at     = Column(DateTime, nullable=True)
    reverted_by     = Column(String(200), nullable=True)
