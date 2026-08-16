"""
Custom error classes and error handlers.
"""


class VisionAttendError(Exception):
    """Base exception for VisionAttend."""
    
    def __init__(self, message, status_code=400):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class ValidationError(VisionAttendError):
    """Raised when input validation fails."""
    
    def __init__(self, message):
        super().__init__(message, status_code=400)


class AuthenticationError(VisionAttendError):
    """Raised when authentication fails."""
    
    def __init__(self, message):
        super().__init__(message, status_code=401)


class NotFoundError(VisionAttendError):
    """Raised when resource is not found."""
    
    def __init__(self, message):
        super().__init__(message, status_code=404)


class ConflictError(VisionAttendError):
    """Raised when resource conflict occurs."""
    
    def __init__(self, message):
        super().__init__(message, status_code=409)


class RecognitionError(VisionAttendError):
    """Raised when face recognition fails."""
    
    def __init__(self, message):
        super().__init__(message, status_code=400)


def error_response(error, status_code=None):
    """Convert exception to JSON response."""
    if isinstance(error, VisionAttendError):
        status = status_code or error.status_code
        message = error.message
    else:
        status = status_code or 500
        message = str(error) or "Internal server error"
    
    return {
        'status': 'error',
        'message': message,
    }, status
