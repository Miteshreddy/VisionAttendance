"""
Database models for VisionAttend.
Uses SQLAlchemy ORM for database abstraction.
"""

from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
import json

db = SQLAlchemy()


class User(db.Model):
    """User model - represents a person in the attendance system."""
    
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=True)
    department = db.Column(db.String(100), nullable=True)
    
    # Face-related fields
    face_embedding = db.Column(db.Text, nullable=True)  # JSON string
    profile_image = db.Column(db.String(255), nullable=True)
    
    # Metadata
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)
    
    # Relationships
    face_records = db.relationship('Face', backref='user', lazy=True, cascade='all, delete-orphan')
    attendance_records = db.relationship('Attendance', backref='user', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self, include_embedding=False):
        """Convert user to dictionary."""
        data = {
            'id': self.id,
            'student_id': self.student_id,
            'name': self.name,
            'email': self.email,
            'department': self.department,
            'profile_image': self.profile_image,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'is_active': self.is_active,
        }
        
        if include_embedding and self.face_embedding:
            try:
                data['face_embedding'] = json.loads(self.face_embedding)
            except:
                pass
        
        return data
    
    def __repr__(self):
        return f'<User {self.student_id}: {self.name}>'


class Face(db.Model):
    """Face model - stores face embeddings and metadata."""
    
    __tablename__ = 'faces'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    
    # Embedding (serialized as JSON)
    embedding = db.Column(db.Text, nullable=False)
    
    # Source information
    source_image = db.Column(db.String(255), nullable=True)
    is_primary = db.Column(db.Boolean, default=True)
    
    # Metadata
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert face to dictionary."""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'source_image': self.source_image,
            'is_primary': self.is_primary,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
    
    def __repr__(self):
        return f'<Face {self.id} for User {self.user_id}>'


class Attendance(db.Model):
    """Attendance model - stores attendance records."""
    
    __tablename__ = 'attendance'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    
    # Attendance details
    date = db.Column(db.Date, nullable=False, index=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False, index=True)
    status = db.Column(db.String(20), default='Present', nullable=False)  # Present, Absent, Late
    
    # Recognition metadata
    match_score = db.Column(db.Float, nullable=True)
    recognition_method = db.Column(db.String(50), nullable=True)  # camera, upload, manual
    
    # Record metadata
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert attendance to dictionary."""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_name': self.user.name if self.user else None,
            'student_id': self.user.student_id if self.user else None,
            'date': self.date.isoformat() if self.date else None,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'status': self.status,
            'match_score': self.match_score,
            'recognition_method': self.recognition_method,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
    
    def __repr__(self):
        return f'<Attendance {self.user_id} on {self.date}>'


class Session(db.Model):
    """Session model - tracks recognition sessions."""
    
    __tablename__ = 'sessions'
    
    id = db.Column(db.Integer, primary_key=True)
    
    # Session details
    session_name = db.Column(db.String(100), nullable=False)
    status = db.Column(db.String(20), default='active')  # active, completed, cancelled
    
    # Timing
    started_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    ended_at = db.Column(db.DateTime, nullable=True)
    
    # Statistics
    total_recognitions = db.Column(db.Integer, default=0)
    successful_recognitions = db.Column(db.Integer, default=0)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert session to dictionary."""
        return {
            'id': self.id,
            'session_name': self.session_name,
            'status': self.status,
            'started_at': self.started_at.isoformat() if self.started_at else None,
            'ended_at': self.ended_at.isoformat() if self.ended_at else None,
            'total_recognitions': self.total_recognitions,
            'successful_recognitions': self.successful_recognitions,
        }
    
    def __repr__(self):
        return f'<Session {self.id}: {self.session_name}>'


class Settings(db.Model):
    """Settings model - stores application configuration."""
    
    __tablename__ = 'settings'
    
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(100), unique=True, nullable=False)
    value = db.Column(db.Text, nullable=False)
    description = db.Column(db.String(255), nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert setting to dictionary."""
        return {
            'key': self.key,
            'value': self.value,
            'description': self.description,
        }
    
    def __repr__(self):
        return f'<Setting {self.key}>'
