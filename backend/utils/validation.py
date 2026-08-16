"""
Validation utilities for request data.
"""

import re
from utils.errors import ValidationError


class Validator:
    """Input validation utilities."""
    
    @staticmethod
    def validate_student_id(student_id):
        """Validate student ID format."""
        if not student_id or not isinstance(student_id, str):
            raise ValidationError("Student ID must be a non-empty string")
        
        if len(student_id) < 3 or len(student_id) > 20:
            raise ValidationError("Student ID must be between 3 and 20 characters")
        
        if not re.match(r'^[a-zA-Z0-9_-]+$', student_id):
            raise ValidationError("Student ID can only contain letters, numbers, underscores, and hyphens")
    
    @staticmethod
    def validate_name(name):
        """Validate user name."""
        if not name or not isinstance(name, str):
            raise ValidationError("Name must be a non-empty string")
        
        if len(name) < 2 or len(name) > 120:
            raise ValidationError("Name must be between 2 and 120 characters")
    
    @staticmethod
    def validate_email(email):
        """Validate email format."""
        if not email:
            return  # Email is optional
        
        if not isinstance(email, str):
            raise ValidationError("Email must be a string")
        
        email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        if not re.match(email_regex, email):
            raise ValidationError("Invalid email format")
    
    @staticmethod
    def validate_department(department):
        """Validate department."""
        if not department:
            return  # Department is optional
        
        if not isinstance(department, str):
            raise ValidationError("Department must be a string")
        
        if len(department) > 100:
            raise ValidationError("Department name too long (max 100 characters)")
    
    @staticmethod
    def validate_image_file(file):
        """Validate uploaded image file."""
        if not file:
            raise ValidationError("No file provided")
        
        if file.filename == '':
            raise ValidationError("No selected file")
        
        allowed_extensions = {'jpg', 'jpeg', 'png', 'gif', 'bmp'}
        if not file.filename.lower().split('.')[-1] in allowed_extensions:
            raise ValidationError(f"File type not allowed. Allowed: {', '.join(allowed_extensions)}")
    
    @staticmethod
    def validate_pagination(skip, limit, max_limit=100):
        """Validate pagination parameters."""
        try:
            skip = int(skip) if skip else 0
            limit = int(limit) if limit else 20
        except (ValueError, TypeError):
            raise ValidationError("Skip and limit must be integers")
        
        if skip < 0:
            raise ValidationError("Skip cannot be negative")
        
        if limit < 1:
            raise ValidationError("Limit must be at least 1")
        
        if limit > max_limit:
            raise ValidationError(f"Limit cannot exceed {max_limit}")
        
        return skip, limit
    
    @staticmethod
    def validate_date_range(start_date, end_date):
        """Validate date range."""
        from datetime import datetime
        
        if start_date and end_date:
            try:
                start = datetime.fromisoformat(start_date)
                end = datetime.fromisoformat(end_date)
                
                if start > end:
                    raise ValidationError("Start date cannot be after end date")
            except ValueError:
                raise ValidationError("Invalid date format. Use ISO format (YYYY-MM-DD)")
