"""Helper functions."""

import os
import json
from datetime import datetime
from functools import wraps
from flask import jsonify
from utils.errors import error_response, VisionAttendError
import logging

logger = logging.getLogger(__name__)


def ensure_dir(directory):
    """Ensure directory exists."""
    os.makedirs(directory, exist_ok=True)


def safe_json_response(data, status_code=200):
    """Create a safe JSON response."""
    try:
        return jsonify(data), status_code
    except Exception as e:
        logger.error(f"Error creating JSON response: {e}")
        return error_response(e)


def success_response(data=None, message="Success", status_code=200):
    """Create a success response."""
    response = {
        'status': 'success',
        'message': message,
    }
    if data is not None:
        response['data'] = data
    
    return jsonify(response), status_code


def handle_errors(f):
    """Decorator to handle errors in routes."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except VisionAttendError as e:
            return error_response(e)
        except Exception as e:
            logger.error(f"Unexpected error in {f.__name__}: {e}")
            return error_response(e, 500)
    
    return decorated_function


def json_serialize(obj):
    """JSON serializer for objects not serializable by default json code."""
    if isinstance(obj, datetime):
        return obj.isoformat()
    raise TypeError(f"Type {type(obj)} not serializable")
