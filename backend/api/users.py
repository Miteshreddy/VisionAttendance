"""
User management endpoints.
"""

from flask import Blueprint, request, jsonify
from database import db, User
from services import UserService
from utils import ValidationError, NotFoundError, ConflictError, handle_errors, success_response, error_response
from utils.validation import Validator

users_bp = Blueprint('users', __name__, url_prefix='/api/users')
user_service = UserService()


@users_bp.route('', methods=['POST'])
@handle_errors
def create_user():
    """Create a new user."""
    data = request.get_json()
    
    if not data:
        raise ValidationError("Request body must be JSON")
    
    # Validate required fields
    student_id = data.get('student_id')
    name = data.get('name')
    
    Validator.validate_student_id(student_id)
    Validator.validate_name(name)
    
    # Validate optional fields
    email = data.get('email')
    department = data.get('department')
    
    if email:
        Validator.validate_email(email)
    if department:
        Validator.validate_department(department)
    
    # Create user
    user, error = user_service.create_user(
        student_id=student_id,
        name=name,
        email=email,
        department=department
    )
    
    if error:
        raise ConflictError(error)
    
    return success_response(user.to_dict(), "User created successfully", 201)


@users_bp.route('', methods=['GET'])
@handle_errors
def list_users():
    """List all users with pagination."""
    skip = request.args.get('skip', 0, type=int)
    limit = request.args.get('limit', 20, type=int)
    
    Validator.validate_pagination(skip, limit)
    
    users, total = user_service.list_users(skip=skip, limit=limit)
    
    return jsonify({
        'status': 'success',
        'data': [u.to_dict() for u in users],
        'pagination': {
            'skip': skip,
            'limit': limit,
            'total': total,
        }
    }), 200


@users_bp.route('/<int:user_id>', methods=['GET'])
@handle_errors
def get_user(user_id):
    """Get user by ID."""
    user = user_service.get_user(user_id)
    
    if not user:
        raise NotFoundError(f"User with ID {user_id} not found")
    
    return success_response(user.to_dict())


@users_bp.route('/<int:user_id>', methods=['PUT'])
@handle_errors
def update_user(user_id):
    """Update user information."""
    data = request.get_json()
    
    if not data:
        raise ValidationError("Request body must be JSON")
    
    # Validate optional fields
    if 'name' in data:
        Validator.validate_name(data['name'])
    if 'email' in data:
        Validator.validate_email(data['email'])
    if 'department' in data:
        Validator.validate_department(data['department'])
    
    user, error = user_service.update_user(user_id, **data)
    
    if error:
        if 'not found' in error.lower():
            raise NotFoundError(error)
        raise ValidationError(error)
    
    return success_response(user.to_dict(), "User updated successfully")


@users_bp.route('/<int:user_id>', methods=['DELETE'])
@handle_errors
def delete_user(user_id):
    """Delete user (soft delete)."""
    success, message = user_service.delete_user(user_id, hard_delete=False)
    
    if not success:
        raise NotFoundError(message)
    
    return success_response(None, message)


@users_bp.route('/search', methods=['GET'])
@handle_errors
def search_users():
    """Search users by name or student_id."""
    query = request.args.get('q', '')
    limit = request.args.get('limit', 20, type=int)
    
    if not query:
        raise ValidationError("Search query required")
    
    users = user_service.search_users(query, limit=limit)
    
    return jsonify({
        'status': 'success',
        'data': [u.to_dict() for u in users],
    }), 200
