"""
Face recognition and registration endpoints.
"""

from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
import cv2
import numpy as np
import os
from services import RecognitionService, UserService
from utils import ValidationError, NotFoundError, RecognitionError, handle_errors, success_response, error_response
from utils.validation import Validator
import logging

logger = logging.getLogger(__name__)

recognition_bp = Blueprint('recognition', __name__, url_prefix='/api/recognition')
recognition_service = RecognitionService()
user_service = UserService()


@recognition_bp.route('/register', methods=['POST'])
@handle_errors
def register_user_face():
    """
    Register a user's face for attendance tracking.
    
    Expects:
    - user_id: User ID (required)
    - image: Image file or base64 encoded image
    """
    data = request.form.to_dict()
    user_id = data.get('user_id')
    
    if not user_id:
        raise ValidationError("user_id is required")
    
    try:
        user_id = int(user_id)
    except ValueError:
        raise ValidationError("user_id must be an integer")
    
    # Get the uploaded file
    if 'image' not in request.files:
        raise ValidationError("No image provided")
    
    file = request.files['image']
    Validator.validate_image_file(file)
    
    # Save temporary file
    temp_filename = secure_filename(f"{user_id}_{file.filename}")
    temp_path = os.path.join('/tmp', temp_filename)
    file.save(temp_path)
    
    try:
        # Register face
        face, error = recognition_service.register_user_face(user_id, temp_path)
        
        if error:
            raise RecognitionError(error)
        
        return success_response({
            'user_id': user_id,
            'face_id': face.id,
        }, "Face registered successfully")
    
    finally:
        # Clean up
        if os.path.exists(temp_path):
            os.remove(temp_path)


@recognition_bp.route('/identify', methods=['POST'])
@handle_errors
def identify_person():
    """
    Identify a person from an image.
    
    Expects:
    - image: Image file or base64 encoded image
    
    Returns:
    - user: Matched user info
    - confidence: Match confidence (0-1)
    """
    if 'image' not in request.files:
        raise ValidationError("No image provided")
    
    file = request.files['image']
    Validator.validate_image_file(file)
    
    # Save temporary file
    temp_filename = secure_filename(file.filename)
    temp_path = os.path.join('/tmp', temp_filename)
    file.save(temp_path)
    
    try:
        # Recognize face
        user, confidence, message = recognition_service.recognize_face(temp_path)
        
        if user is None:
            return jsonify({
                'status': 'success',
                'identified': False,
                'message': message,
                'confidence': confidence,
            }), 200
        
        return jsonify({
            'status': 'success',
            'identified': True,
            'user': user.to_dict(),
            'confidence': float(confidence),
            'message': message,
        }), 200
    
    finally:
        # Clean up
        if os.path.exists(temp_path):
            os.remove(temp_path)


@recognition_bp.route('/validate', methods=['POST'])
@handle_errors
def validate_face():
    """
    Validate that an image contains exactly one face.
    Useful for pre-validation before registration.
    """
    if 'image' not in request.files:
        raise ValidationError("No image provided")
    
    file = request.files['image']
    Validator.validate_image_file(file)
    
    # Save temporary file
    temp_filename = secure_filename(file.filename)
    temp_path = os.path.join('/tmp', temp_filename)
    file.save(temp_path)
    
    try:
        # Load image
        image = cv2.imread(temp_path)
        if image is None:
            raise ValidationError("Cannot read image file")
        
        # Validate face count
        from ml import FaceDetector
        detector = FaceDetector()
        is_valid, message, face_data = detector.validate_single_face(image)
        
        return jsonify({
            'status': 'success',
            'valid': is_valid,
            'message': message,
        }), 200
    
    finally:
        # Clean up
        if os.path.exists(temp_path):
            os.remove(temp_path)
