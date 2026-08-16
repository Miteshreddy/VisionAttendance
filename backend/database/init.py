"""Database initialization and utilities."""

import os
from flask_sqlalchemy import SQLAlchemy


def init_db(app):
    """Initialize database with Flask app."""
    from .models import db
    db.init_app(app)
    
    with app.app_context():
        db.create_all()


def reset_db(app):
    """Reset database - WARNING: Deletes all data."""
    from .models import db
    
    with app.app_context():
        db.drop_all()
        db.create_all()
        print("Database reset successfully.")


def seed_sample_data(app):
    """Seed database with sample data for testing."""
    from .models import db, User
    from datetime import datetime
    
    with app.app_context():
        # Check if data already exists
        if User.query.first():
            print("Database already has users, skipping seed.")
            return
        
        # Add sample users
        users = [
            User(
                student_id='STU001',
                name='Alice Johnson',
                email='alice@example.com',
                department='Computer Science',
                is_active=True
            ),
            User(
                student_id='STU002',
                name='Bob Smith',
                email='bob@example.com',
                department='Computer Science',
                is_active=True
            ),
            User(
                student_id='STU003',
                name='Carol Davis',
                email='carol@example.com',
                department='Information Technology',
                is_active=True
            ),
        ]
        
        for user in users:
            db.session.add(user)
        
        db.session.commit()
        print(f"Seeded {len(users)} sample users.")
