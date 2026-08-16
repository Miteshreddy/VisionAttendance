"""
Unit tests for backend services.
"""

import pytest
import os
import sys

# Add backend to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import create_app
from database import db, User, Attendance, Face
from config import TestingConfig


@pytest.fixture
def app():
    """Create app for testing."""
    app = create_app('testing')
    
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    """Create test client."""
    return app.test_client()


@pytest.fixture
def sample_user(app):
    """Create sample user for testing."""
    with app.app_context():
        user = User(
            student_id='TEST001',
            name='Test User',
            email='test@example.com',
            department='Testing'
        )
        db.session.add(user)
        db.session.commit()
        return user


class TestHealthEndpoint:
    """Test health check endpoint."""
    
    def test_health_check(self, client):
        """Test health endpoint."""
        response = client.get('/api/health')
        assert response.status_code == 200
        data = response.get_json()
        assert data['status'] == 'ok'
        assert 'database' in data


class TestUserAPI:
    """Test user management API."""
    
    def test_create_user(self, client):
        """Test user creation."""
        user_data = {
            'student_id': 'STU001',
            'name': 'John Doe',
            'email': 'john@example.com',
            'department': 'CS'
        }
        response = client.post('/api/users', json=user_data)
        assert response.status_code == 201
        data = response.get_json()
        assert data['status'] == 'success'
        assert data['data']['name'] == 'John Doe'
    
    def test_create_user_duplicate(self, client, sample_user):
        """Test duplicate student ID rejection."""
        user_data = {
            'student_id': 'TEST001',
            'name': 'Another User',
            'email': 'another@example.com',
        }
        response = client.post('/api/users', json=user_data)
        assert response.status_code == 409  # Conflict
    
    def test_list_users(self, client, sample_user):
        """Test listing users."""
        response = client.get('/api/users')
        assert response.status_code == 200
        data = response.get_json()
        assert data['status'] == 'success'
        assert len(data['data']) > 0
    
    def test_get_user(self, client, sample_user):
        """Test getting user by ID."""
        response = client.get(f'/api/users/{sample_user.id}')
        assert response.status_code == 200
        data = response.get_json()
        assert data['data']['name'] == 'Test User'
    
    def test_update_user(self, client, sample_user):
        """Test user update."""
        update_data = {'name': 'Updated Name'}
        response = client.put(f'/api/users/{sample_user.id}', json=update_data)
        assert response.status_code == 200
        data = response.get_json()
        assert data['data']['name'] == 'Updated Name'


class TestAttendanceAPI:
    """Test attendance API."""
    
    def test_mark_attendance(self, client, sample_user):
        """Test marking attendance."""
        response = client.post('/api/attendance/mark', json={'user_id': sample_user.id})
        assert response.status_code == 200
        data = response.get_json()
        assert data['status'] == 'success'
    
    def test_mark_attendance_twice(self, client, sample_user):
        """Test that marking attendance twice returns already marked."""
        # First mark
        response1 = client.post('/api/attendance/mark', json={'user_id': sample_user.id})
        assert response1.status_code == 200
        
        # Second mark should return "already marked"
        response2 = client.post('/api/attendance/mark', json={'user_id': sample_user.id})
        assert response2.status_code == 200
        data = response2.get_json()
        assert 'already' in data['message'].lower()
    
    def test_get_todays_attendance(self, client, sample_user):
        """Test getting today's attendance."""
        # Mark attendance first
        client.post('/api/attendance/mark', json={'user_id': sample_user.id})
        
        # Get today's attendance
        response = client.get('/api/attendance/today')
        assert response.status_code == 200
        data = response.get_json()
        assert len(data['data']) > 0


class TestDashboardAPI:
    """Test dashboard API."""
    
    def test_dashboard_summary(self, client, sample_user):
        """Test dashboard summary."""
        response = client.get('/api/dashboard/summary')
        assert response.status_code == 200
        data = response.get_json()
        assert 'data' in data
        assert 'total_users' in data['data']
    
    def test_users_count(self, client, sample_user):
        """Test users count endpoint."""
        response = client.get('/api/dashboard/users/count')
        assert response.status_code == 200
        data = response.get_json()
        assert data['data']['total_users'] > 0


if __name__ == '__main__':
    pytest.main([__file__, '-v'])
