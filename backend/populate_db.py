"""
Populate database with test users for development/testing.
This script creates test users and generates mock embeddings for testing.
"""

import json
import numpy as np
from main import create_app
from database.models import db, User, Face
from ml.embedding import EmbeddingGenerator

def create_test_users():
    """Create test users with mock embeddings"""
    
    app = create_app('development')
    
    with app.app_context():
        # Check if users already exist
        existing_users = User.query.all()
        if existing_users:
            print(f"Database already has {len(existing_users)} users. Skipping population.")
            print("\nExisting users:")
            for user in existing_users:
                print(f"  - {user.name} ({user.student_id})")
            return
        
        # Create test users
        test_users_data = [
            {
                'student_id': 'STU001',
                'name': 'Mitesh Reddy',
                'email': 'mitesh@example.com',
                'department': 'Computer Science',
            },
            {
                'student_id': 'STU002',
                'name': 'Priya Singh',
                'email': 'priya@example.com',
                'department': 'Engineering',
            },
            {
                'student_id': 'STU003',
                'name': 'Rahul Kumar',
                'email': 'rahul@example.com',
                'department': 'Computer Science',
            },
            {
                'student_id': 'STU004',
                'name': 'Sarah Johnson',
                'email': 'sarah@example.com',
                'department': 'Data Science',
            },
            {
                'student_id': 'STU005',
                'name': 'Ahmed Hassan',
                'email': 'ahmed@example.com',
                'department': 'Engineering',
            },
        ]
        
        embedding_gen = EmbeddingGenerator()
        
        print("Creating test users and embeddings...")
        for user_data in test_users_data:
            # Create user
            user = User(
                student_id=user_data['student_id'],
                name=user_data['name'],
                email=user_data['email'],
                department=user_data['department'],
                is_active=True
            )
            
            # Generate mock embedding (random vector normalized to look realistic)
            # In real scenario, this would come from actual face image
            mock_embedding = np.random.randn(512)  # Facenet512 produces 512-dim embeddings
            mock_embedding = mock_embedding / np.linalg.norm(mock_embedding)  # Normalize
            
            embedding_json = embedding_gen.embedding_to_json(mock_embedding)
            user.face_embedding = embedding_json
            
            db.session.add(user)
            db.session.flush()  # Get the user ID
            
            # Create face record
            face = Face(
                user_id=user.id,
                embedding=embedding_json,
                is_primary=True
            )
            db.session.add(face)
            
            print(f"  [+] {user.name} ({user.student_id})")
        
        db.session.commit()
        
        print("\n[OK] Database populated successfully!")
        print(f"   Created {len(test_users_data)} test users")
        
        # List created users
        print("\nTest Users (can be used for recognition testing):")
        users = User.query.all()
        for user in users:
            print(f"  - {user.name}")
            print(f"    Student ID: {user.student_id}")
            print(f"    Email: {user.email}")
            print(f"    Department: {user.department}")
            print()

if __name__ == '__main__':
    try:
        create_test_users()
    except Exception as e:
        print(f"[ERROR] {e}")
        import traceback
        traceback.print_exc()
