"""
Health and status endpoints.
"""

from flask import Blueprint, jsonify
from utils.helpers import handle_errors
from database.models import User

health_bp = Blueprint('health', __name__, url_prefix='/api')


@health_bp.route('/health', methods=['GET'])
@handle_errors
def health_check():
    """Health check endpoint."""
    try:
        # Check database connection
        User.query.first()
        db_status = 'ok'
    except Exception as e:
        import logging
        logging.getLogger(__name__).error(f"Health DB check failed: {e}")
        db_status = 'error'
    
    return jsonify({
        'status': 'ok',
        'database': db_status,
        'service': 'VisionAttend'
    }), 200
