"""
Configuration management for VisionAttend backend.
Loads settings from environment variables with sensible defaults.
"""

import os
from pathlib import Path

# Base directory
BASE_DIR = Path(__file__).parent.parent.parent

class Config:
    """Base configuration."""
    
    # Flask
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    DEBUG = False
    TESTING = False
    
    # Database
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 'sqlite:///visionattend.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Face Recognition
    RECOGNITION_THRESHOLD = float(os.getenv('RECOGNITION_THRESHOLD', 0.6))
    MIN_FACES_REQUIRED = int(os.getenv('MIN_FACES_REQUIRED', 1))
    MAX_FACES_ALLOWED = int(os.getenv('MAX_FACES_ALLOWED', 1))
    FACE_DETECTION_CONFIDENCE = float(os.getenv('FACE_DETECTION_CONFIDENCE', 0.5))
    
    # Camera
    CAMERA_INDEX = int(os.getenv('CAMERA_INDEX', 0))
    FRAME_SKIP = int(os.getenv('FRAME_SKIP', 5))
    RECOGNITION_INTERVAL = float(os.getenv('RECOGNITION_INTERVAL', 2.0))
    ATTENDANCE_COOLDOWN = int(os.getenv('ATTENDANCE_COOLDOWN', 300))
    
    # Image Upload
    MAX_IMAGE_SIZE = int(os.getenv('MAX_IMAGE_SIZE', 5242880))  # 5MB
    ALLOWED_IMAGE_FORMATS = os.getenv('ALLOWED_IMAGE_FORMATS', 'jpg,jpeg,png').split(',')
    
    # Admin
    ADMIN_USERNAME = os.getenv('ADMIN_USERNAME', 'admin')
    ADMIN_PASSWORD = os.getenv('ADMIN_PASSWORD', 'admin123')
    
    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:3000,http://localhost:5000').split(',')
    
    # Logging
    LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
    
    # Paths
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
    DATABASE_FOLDER = os.path.join(BASE_DIR, 'data')
    
    def __init__(self):
        """Create necessary directories if they don't exist."""
        os.makedirs(self.UPLOAD_FOLDER, exist_ok=True)
        os.makedirs(self.DATABASE_FOLDER, exist_ok=True)


class DevelopmentConfig(Config):
    """Development configuration."""
    DEBUG = True
    TESTING = False


class TestingConfig(Config):
    """Testing configuration."""
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'


class ProductionConfig(Config):
    """Production configuration."""
    DEBUG = False
    TESTING = False


def get_config(env=None):
    """Get configuration based on environment."""
    if env is None:
        env = os.getenv('FLASK_ENV', 'development')
    
    if env == 'production':
        return ProductionConfig()
    elif env == 'testing':
        return TestingConfig()
    else:
        return DevelopmentConfig()
