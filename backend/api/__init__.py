"""API module."""

from .health import health_bp
from .users import users_bp
from .recognition import recognition_bp
from .attendance import attendance_bp
from .dashboard import dashboard_bp

def register_blueprints(app):
    """Register all API blueprints with the Flask app."""
    app.register_blueprint(health_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(recognition_bp)
    app.register_blueprint(attendance_bp)
    app.register_blueprint(dashboard_bp)

__all__ = [
    'health_bp',
    'users_bp',
    'recognition_bp',
    'attendance_bp',
    'dashboard_bp',
    'register_blueprints',
]
