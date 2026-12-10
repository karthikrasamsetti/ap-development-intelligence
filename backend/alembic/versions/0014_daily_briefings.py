"""Register the existing daily briefing model for new databases."""
from alembic import op

from app.models import DailyBriefing

revision = "0014_daily_briefings"
down_revision = "0013_financial_provenance"
branch_labels = None
depends_on = None


def upgrade():
    DailyBriefing.__table__.create(bind=op.get_bind(), checkfirst=True)


def downgrade():
    raise RuntimeError("Daily briefing history must be preserved")
