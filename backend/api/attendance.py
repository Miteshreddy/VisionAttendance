"""
Attendance tracking endpoints.
"""

from flask import Blueprint, request, jsonify, send_file
from services import AttendanceService, RecognitionService
from database import db, Attendance
from utils import ValidationError, NotFoundError, handle_errors, success_response
from utils.validation import Validator
from datetime import datetime
import csv
from io import StringIO, BytesIO
import logging

logger = logging.getLogger(__name__)

attendance_bp = Blueprint('attendance', __name__, url_prefix='/api/attendance')
attendance_service = AttendanceService()
recognition_service = RecognitionService()


@attendance_bp.route('/mark', methods=['POST'])
@handle_errors
def mark_attendance():
    """
    Mark attendance for a user.
    
    Can mark attendance by:
    1. user_id directly
    2. image (face recognition + automatic marking)
    """
    data = request.get_json()
    
    if not data:
        raise ValidationError("Request body must be JSON")
    
    user_id = data.get('user_id')
    
    # If no user_id, try to identify from image
    if not user_id and 'image' in request.files:
        file = request.files['image']
        Validator.validate_image_file(file)
        
        # Recognize the person
        import os
        from werkzeug.utils import secure_filename
        
        temp_filename = secure_filename(file.filename)
        temp_path = os.path.join('/tmp', temp_filename)
        file.save(temp_path)
        
        try:
            user, confidence, message = recognition_service.recognize_face(temp_path)
            
            if user is None:
                return jsonify({
                    'status': 'error',
                    'message': 'Face not recognized: ' + message,
                }), 400
            
            user_id = user.id
        finally:
            if os.path.exists(temp_path):
                os.remove(temp_path)
    
    if not user_id:
        raise ValidationError("user_id or image is required")
    
    try:
        user_id = int(user_id)
    except ValueError:
        raise ValidationError("user_id must be an integer")
    
    status = data.get('status', 'Present')
    match_score = data.get('match_score')
    recognition_method = data.get('recognition_method', 'manual')
    
    # Mark attendance
    attendance, error = attendance_service.mark_attendance(
        user_id=user_id,
        status=status,
        match_score=match_score,
        recognition_method=recognition_method
    )
    
    if error:
        if 'already marked' in error.lower():
            return jsonify({
                'status': 'info',
                'message': error,
                'data': attendance.to_dict() if attendance else None,
            }), 200
        raise ValidationError(error)
    
    return success_response(attendance.to_dict(), "Attendance marked successfully")


@attendance_bp.route('/today', methods=['GET'])
@handle_errors
def get_todays_attendance():
    """Get all attendance records for today."""
    records = attendance_service.get_todays_attendance()
    
    return jsonify({
        'status': 'success',
        'data': [r.to_dict() for r in records],
        'count': len(records),
    }), 200


@attendance_bp.route('/history', methods=['GET'])
@handle_errors
def get_attendance_history():
    """Get attendance history with filtering and pagination."""
    user_id = request.args.get('user_id', type=int)
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    skip = request.args.get('skip', 0, type=int)
    limit = request.args.get('limit', 50, type=int)
    
    Validator.validate_pagination(skip, limit)
    
    if start_date or end_date:
        Validator.validate_date_range(start_date, end_date)
        
        from datetime import datetime
        start_date = datetime.fromisoformat(start_date) if start_date else None
        end_date = datetime.fromisoformat(end_date) if end_date else None
    
    records, total = attendance_service.get_attendance_history(
        user_id=user_id,
        start_date=start_date,
        end_date=end_date,
        skip=skip,
        limit=limit
    )
    
    return jsonify({
        'status': 'success',
        'data': [r.to_dict() for r in records],
        'pagination': {
            'skip': skip,
            'limit': limit,
            'total': total,
        }
    }), 200


@attendance_bp.route('/stats', methods=['GET'])
@handle_errors
def get_attendance_stats():
    """Get attendance statistics."""
    stats = attendance_service.get_attendance_stats_today()
    
    return jsonify({
        'status': 'success',
        'data': stats,
    }), 200


@attendance_bp.route('/export', methods=['GET'])
@handle_errors
def export_attendance_csv():
    """Export attendance records as CSV."""
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    user_id = request.args.get('user_id', type=int)
    
    if start_date or end_date:
        Validator.validate_date_range(start_date, end_date)
        
        from datetime import datetime
        start_date = datetime.fromisoformat(start_date) if start_date else None
        end_date = datetime.fromisoformat(end_date) if end_date else None
    
    # Get CSV data
    csv_data = attendance_service.export_attendance_csv(start_date, end_date, user_id)
    
    if not csv_data:
        raise ValidationError("No attendance records found")
    
    # Create CSV file
    output = StringIO()
    writer = csv.DictWriter(output, fieldnames=csv_data[0].keys())
    writer.writeheader()
    writer.writerows(csv_data)
    
    # Convert to bytes
    mem = BytesIO()
    mem.write(output.getvalue().encode('utf-8'))
    mem.seek(0)
    
    return send_file(
        mem,
        mimetype='text/csv',
        as_attachment=True,
        download_name='attendance_export.csv'
    )
