"""
User service - handles user management operations.
"""

from database.models import db, User, Face
from ml.embedding import EmbeddingGenerator
import logging
import os
from datetime import datetime

logger = logging.getLogger(__name__)


class UserService:
    """Manages user-related operations."""
    
    def __init__(self, config=None):
        """Initialize user service."""
        self.config = config
        self.embedding_generator = EmbeddingGenerator()
    
    def create_user(self, student_id, name, email=None, department=None):
        """
        Create a new user.
        
        Args:
            student_id: Unique student ID
            name: User's full name
            email: User's email (optional)
            department: Department (optional)
        
        Returns:
            Tuple (user: User, error: str or None)
        """
        try:
            # Check if user already exists
            existing = User.query.filter_by(student_id=student_id).first()
            if existing:
                return None, f"User with student_id '{student_id}' already exists"
            
            # Create new user
            user = User(
                student_id=student_id,
                name=name,
                email=email,
                department=department,
                is_active=True
            )
            
            db.session.add(user)
            db.session.commit()
            
            logger.info(f"Created user: {student_id} - {name}")
            return user, None
        
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error creating user: {e}")
            return None, f"Error creating user: {str(e)}"
    
    def get_user(self, user_id):
        """Get user by ID."""
        try:
            return User.query.get(user_id)
        except Exception as e:
            logger.error(f"Error getting user: {e}")
            return None
    
    def get_user_by_student_id(self, student_id):
        """Get user by student ID."""
        try:
            return User.query.filter_by(student_id=student_id).first()
        except Exception as e:
            logger.error(f"Error getting user: {e}")
            return None
    
    def list_users(self, skip=0, limit=100, active_only=True):
        """
        List users with pagination.
        
        Returns:
            Tuple (users: list, total: int)
        """
        try:
            query = User.query
            if active_only:
                query = query.filter_by(is_active=True)
            
            total = query.count()
            users = query.offset(skip).limit(limit).all()
            
            return users, total
        except Exception as e:
            logger.error(f"Error listing users: {e}")
            return [], 0
    
    def update_user(self, user_id, **kwargs):
        """Update user information."""
        try:
            user = User.query.get(user_id)
            if not user:
                return None, "User not found"
            
            allowed_fields = ['name', 'email', 'department', 'is_active']
            for field, value in kwargs.items():
                if field in allowed_fields:
                    setattr(user, field, value)
            
            user.updated_at = datetime.utcnow()
            db.session.commit()
            
            logger.info(f"Updated user: {user_id}")
            return user, None
        
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error updating user: {e}")
            return None, f"Error updating user: {str(e)}"
    
    def set_user_face_embedding(self, user_id, embedding_json, image_path=None):
        """
        Set or update user's face embedding.
        
        Args:
            user_id: User ID
            embedding_json: Embedding as JSON string
            image_path: Path to saved face image
        
        Returns:
            Tuple (user: User, error: str or None)
        """
        try:
            user = User.query.get(user_id)
            if not user:
                return None, "User not found"
            
            user.face_embedding = embedding_json
            if image_path:
                user.profile_image = image_path
            
            user.updated_at = datetime.utcnow()
            db.session.commit()
            
            logger.info(f"Updated face embedding for user: {user_id}")
            return user, None
        
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error setting face embedding: {e}")
            return None, f"Error: {str(e)}"
    
    def delete_user(self, user_id, hard_delete=False):
        """
        Delete user (soft delete by default).
        
        Args:
            user_id: User ID
            hard_delete: If True, delete from database; if False, mark inactive
        
        Returns:
            Tuple (success: bool, message: str)
        """
        try:
            user = User.query.get(user_id)
            if not user:
                return False, "User not found"
            
            if hard_delete:
                db.session.delete(user)
                logger.info(f"Hard deleted user: {user_id}")
            else:
                user.is_active = False
                logger.info(f"Soft deleted user: {user_id}")
            
            db.session.commit()
            return True, "User deleted successfully"
        
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error deleting user: {e}")
            return False, f"Error: {str(e)}"
    
    def search_users(self, query, limit=20):
        """
        Search users by name or student_id.
        
        Args:
            query: Search query string
            limit: Max results
        
        Returns:
            List of users
        """
        try:
            search = f"%{query}%"
            users = User.query.filter(
                (User.name.ilike(search)) | (User.student_id.ilike(search))
            ).limit(limit).all()
            
            return users
        except Exception as e:
            logger.error(f"Error searching users: {e}")
            return []
