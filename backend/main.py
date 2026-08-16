"""
VisionAttend Backend - Main Flask Application
AI Face Recognition Attendance System
"""

import os
import logging
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import configurations and database
from config import get_config
from database import db
from api import register_blueprints
from utils import error_response, VisionAttendError


# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def create_app(config_env=None):
    """
    Application factory - creates and configures Flask app.
    
    Args:
        config_env: Configuration environment ('development', 'production', 'testing')
    
    Returns:
        Flask application instance
    """
    # Get configuration
    config = get_config(config_env)
    
    # Create Flask app
    app = Flask(__name__)
    app.config.from_object(config)
    
    # Initialize extensions
    db.init_app(app)
    
    # Configure CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": config.CORS_ORIGINS,
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True,
            "max_age": 3600
        }
    })
    
    # Create database tables
    with app.app_context():
        try:
            db.create_all()
            logger.info("Database initialized")
        except Exception as e:
            logger.error(f"Error initializing database: {e}")
    
    # Register API blueprints
    register_blueprints(app)
    
    # Error handlers
    @app.errorhandler(400)
    def bad_request(error):
        return error_response(error, 400)
    
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'status': 'error', 'message': 'Endpoint not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        logger.error(f"Internal error: {error}")
        return error_response(error, 500)
    
    @app.errorhandler(VisionAttendError)
    def handle_vision_attend_error(error):
        return error_response(error)
    
    # Logging
    @app.before_request
    def log_request():
        from flask import request
        logger.debug(f"{request.method} {request.path}")
    
    @app.after_request
    def log_response(response):
        logger.debug(f"Response: {response.status_code}")
        return response
    
    # Root endpoint
    @app.route('/')
    def index():
        return jsonify({
            'name': 'VisionAttend',
            'tagline': 'AI Face Recognition Attendance System',
            'version': '1.0.0',
            'api_docs': '/api/docs',
            'health': '/api/health',
        }), 200
    
    logger.info("Application initialized successfully")
    
    return app


if __name__ == '__main__':
    app = create_app()
    app.run(
        host='0.0.0.0',
        port=9999,
        debug=app.config['DEBUG']
    )
