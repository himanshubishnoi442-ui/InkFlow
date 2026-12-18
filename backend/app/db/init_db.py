"""Safely initialize and migrate database tables without dropping existing data."""

from sqlalchemy import inspect, select, text

from app.db.base import Base
from app.db.session import SessionLocal, engine
import app.models  # noqa: F401  Ensure all ORM models are registered on Base.metadata
from app.models.category import Category

DEFAULT_CATEGORIES = [
    ("Engineering", "engineering", "Software architecture, backend APIs, and systems."),
    ("Design", "design", "UI/UX craft, typography, and product design."),
    ("Database", "database", "Data modeling, indexing, and SQL performance."),
    ("Frontend", "frontend", "React, TypeScript, and modern web interfaces."),
    ("Product", "product", "Product strategy, launches, and lessons learned."),
]


def _migrate_blog_posts_user_id() -> None:
    """Safely add user_id foreign key to blog_posts if missing."""
    inspector = inspect(engine)
    if "blog_posts" not in inspector.get_table_names():
        return

    columns = {col["name"] for col in inspector.get_columns("blog_posts")}
    if "user_id" in columns:
        return

    with engine.begin() as conn:
        row_count = conn.execute(text("SELECT COUNT(*) FROM blog_posts")).scalar() or 0
        null_clause = "NOT NULL" if row_count == 0 else "NULL"
        conn.execute(
            text(f"ALTER TABLE blog_posts ADD COLUMN user_id INT {null_clause} AFTER id")
        )
        conn.execute(
            text("CREATE INDEX ix_blog_posts_user_id ON blog_posts (user_id)")
        )
        conn.execute(
            text(
                "ALTER TABLE blog_posts "
                "ADD CONSTRAINT fk_blog_posts_user_id "
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE"
            )
        )


def _migrate_blog_posts_categories_and_published_at() -> None:
    """Safely add category_id and published_at columns to blog_posts if missing."""
    inspector = inspect(engine)
    if "blog_posts" not in inspector.get_table_names():
        return

    columns = {col["name"] for col in inspector.get_columns("blog_posts")}

    with engine.begin() as conn:
        if "category_id" not in columns:
            conn.execute(
                text(
                    "ALTER TABLE blog_posts ADD COLUMN category_id INT NULL AFTER user_id"
                )
            )
            conn.execute(
                text(
                    "CREATE INDEX ix_blog_posts_category_id ON blog_posts (category_id)"
                )
            )
            conn.execute(
                text(
                    "ALTER TABLE blog_posts "
                    "ADD CONSTRAINT fk_blog_posts_category_id "
                    "FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL"
                )
            )

        if "published_at" not in columns:
            conn.execute(
                text(
                    "ALTER TABLE blog_posts ADD COLUMN published_at DATETIME NULL AFTER status"
                )
            )
            conn.execute(
                text(
                    "UPDATE blog_posts SET published_at = updated_at "
                    "WHERE status = 'published' AND published_at IS NULL"
                )
            )


def _migrate_users_profile_fields() -> None:
    """Safely add bio and avatar_url columns to users if missing."""
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return

    columns = {col["name"] for col in inspector.get_columns("users")}
    with engine.begin() as conn:
        if "bio" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN bio TEXT NULL AFTER full_name"))
        if "avatar_url" not in columns:
            conn.execute(
                text(
                    "ALTER TABLE users ADD COLUMN avatar_url VARCHAR(500) NULL AFTER bio"
                )
            )


def _seed_default_categories() -> None:
    """Seed starter categories only if the categories table is empty."""
    with SessionLocal() as db:
        existing = db.scalar(select(Category.id).limit(1))
        if existing is not None:
            return
        for name, slug, description in DEFAULT_CATEGORIES:
            db.add(Category(name=name, slug=slug, description=description))
        db.commit()


def init_db() -> None:
    """Create missing tables and apply safe incremental migrations."""
    Base.metadata.create_all(bind=engine, checkfirst=True)
    _migrate_blog_posts_user_id()
    _migrate_blog_posts_categories_and_published_at()
    _migrate_users_profile_fields()
    _seed_default_categories()
