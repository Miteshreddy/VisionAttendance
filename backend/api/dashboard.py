"""
Dashboard and statistics endpoints.
"""

from flask import Blueprint, jsonify
from services import DashboardService
from utils import NotFoundError, handle_errors

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')
dashboard_service = DashboardService()


@dashboard_bp.route('/summary', methods=['GET'])
@handle_errors
def get_dashboard_summary():
    """Get complete dashboard summary."""
    summary = dashboard_service.get_dashboard_summary()
    
    return jsonify({
        'status': 'success',
        'data': summary,
    }), 200


@dashboard_bp.route('/users/count', methods=['GET'])
@handle_errors
def get_users_count():
    """Get total number of registered users."""
    count = dashboard_service.get_total_users()
    
    return jsonify({
        'status': 'success',
        'data': {'total_users': count},
    }), 200


@dashboard_bp.route('/faces/count', methods=['GET'])
@handle_errors
def get_faces_count():
    """Get number of users with registered faces."""
    count = dashboard_service.get_registered_faces()
    
    return jsonify({
        'status': 'success',
        'data': {'registered_faces': count},
    }), 200


@dashboard_bp.route('/attendance/today', methods=['GET'])
@handle_errors
def get_todays_stats():
    """Get today's attendance statistics."""
    stats = dashboard_service.get_todays_attendance_stats()
    
    return jsonify({
        'status': 'success',
        'data': stats,
    }), 200


@dashboard_bp.route('/attendance/weekly', methods=['GET'])
@handle_errors
def get_weekly_stats():
    """Get this week's attendance statistics."""
    stats = dashboard_service.get_weekly_attendance_stats()
    
    return jsonify({
        'status': 'success',
        'data': stats,
    }), 200


@dashboard_bp.route('/attendance/recent', methods=['GET'])
@handle_errors
def get_recent_attendance():
    """Get recent attendance records."""
    limit = int(request.args.get('limit', 10))
    records = dashboard_service.get_recent_attendance_records(limit=limit)
    
    return jsonify({
        'status': 'success',
        'data': records,
    }), 200


@dashboard_bp.route('/users/<int:user_id>/stats', methods=['GET'])
@handle_errors
def get_user_stats(user_id):
    """Get statistics for a specific user."""
    stats, error = dashboard_service.get_user_statistics(user_id)
    
    if error:
        raise NotFoundError(error)
    
    return jsonify({
        'status': 'success',
        'data': stats,
    }), 200
