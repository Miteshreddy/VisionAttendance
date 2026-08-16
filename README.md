# VisionAttend - AI Face Recognition Attendance System

**VisionAttend** is a complete AI-powered face recognition attendance system built with modern web technologies. It enables automatic attendance tracking through facial recognition while providing a comprehensive web interface for user management, history tracking, and analytics.

## Overview

VisionAttend combines:
- **Face Recognition**: Deep learning-based facial identification using DeepFace and embeddings
- **Web Dashboard**: React-based single-page application for attendance management
- **REST API**: Comprehensive Flask backend with proper separation of concerns
- **Database**: SQLAlchemy ORM with SQLite/PostgreSQL support
- **Real-time Processing**: Efficient face detection and matching with configurable thresholds

## Key Features

### User Management
- Register new users with student ID, name, email, and department
- Capture and store face embeddings for each user
- Search and filter users
- Manage user status (active/inactive)

### Face Recognition
- Automatic face detection and validation (single face requirement)
- Deep embedding generation for accurate matching
- Configurable recognition threshold
- Support for multiple recognition methods (camera, upload, manual)

### Attendance Tracking
- Mark attendance through face recognition
- Automatic duplicate prevention (prevents multiple marks in same day or within cooldown period)
- Record match confidence scores
- Filter and search attendance history
- CSV export functionality

### Dashboard & Analytics
- Real-time attendance statistics
- Weekly/daily attendance summaries
- User statistics and trends
- Recent activity monitoring
- Attendance rate calculations

## Architecture

```
┌─────────────────────────────────────────────────────┐
│         FRONTEND (React + Vite)                     │
│  Dashboard | Register | Recognition | History      │
└─────────────────────────────────────────────────────┘
                    ↓↑ REST API
┌─────────────────────────────────────────────────────┐
│         BACKEND (Flask)                             │
│  ├─ API Routes (health, users, recognition, ...)   │
│  ├─ Services (business logic layer)                │
│  ├─ ML/CV (face detection, embedding, matching)    │
│  └─ Database (SQLAlchemy ORM)                      │
└─────────────────────────────────────────────────────┘
                    ↓↑ SQL
┌─────────────────────────────────────────────────────┐
│         DATABASE (SQLite/PostgreSQL)                │
│  Users | Faces | Attendance | Sessions | Settings  │
└─────────────────────────────────────────────────────┘
```

## Tech Stack

### Backend
- **Framework**: Flask 2.3 with Blueprints
- **Database**: SQLAlchemy ORM (SQLite for dev, PostgreSQL ready)
- **ML/CV**: DeepFace, OpenCV, NumPy
- **Validation**: Custom validation layer
- **CORS**: Flask-CORS for frontend integration

### Frontend
- **Framework**: React 18 with React Router
- **Build**: Vite
- **HTTP**: Axios for API communication
- **Styling**: CSS3 with responsive design

### ML/Computer Vision
- **Face Detection**: DeepFace (multiple detector backends)
- **Embeddings**: Facenet512 model (512-dim vectors)
- **Matching**: Euclidean distance with configurable threshold
- **Image Processing**: OpenCV for frame manipulation

## Database Schema

### Users Table
```
- id (primary key)
- student_id (unique)
- name
- email
- department
- face_embedding (JSON string)
- profile_image (file path)
- created_at, updated_at
- is_active (boolean)
```

### Faces Table
```
- id (primary key)
- user_id (foreign key)
- embedding (JSON string of vector)
- source_image (file path)
- is_primary (boolean)
- created_at, updated_at
```

### Attendance Table
```
- id (primary key)
- user_id (foreign key, indexed)
- date (indexed)
- timestamp (indexed)
- status (Present/Absent/Late)
- match_score (float 0-1)
- recognition_method (camera/upload/manual)
- created_at, updated_at
```

### Sessions Table
Tracks recognition sessions for analytics

### Settings Table
Stores application configuration

## API Endpoints

### Health & Status
- `GET /api/health` - Health check

### Users
- `POST /api/users` - Create user
- `GET /api/users` - List users (paginated)
- `GET /api/users/<id>` - Get user
- `PUT /api/users/<id>` - Update user
- `DELETE /api/users/<id>` - Delete user
- `GET /api/users/search` - Search users

### Recognition
- `POST /api/recognition/register` - Register user face
- `POST /api/recognition/identify` - Identify person from image
- `POST /api/recognition/validate` - Validate face in image

### Attendance
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/today` - Today's attendance
- `GET /api/attendance/history` - Attendance history
- `GET /api/attendance/stats` - Attendance statistics
- `GET /api/attendance/export` - Export as CSV

### Dashboard
- `GET /api/dashboard/summary` - Complete dashboard data
- `GET /api/dashboard/users/count` - Total users
- `GET /api/dashboard/faces/count` - Registered faces
- `GET /api/dashboard/attendance/today` - Today's stats
- `GET /api/dashboard/attendance/weekly` - Weekly stats
- `GET /api/dashboard/attendance/recent` - Recent records
- `GET /api/dashboard/users/<id>/stats` - User statistics

## Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- pip and npm

### Backend Setup

1. Clone and navigate to backend:
```bash
cd VisionAttend/backend
python -m venv venv
source venv/Scripts/activate  # Windows
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Initialize database:
```bash
python
>>> from main import create_app
>>> app = create_app()
>>> with app.app_context():
...     from database import db
...     db.create_all()
>>> exit()
```

5. Run backend:
```bash
python main.py
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend:
```bash
cd VisionAttend/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## Configuration

### Environment Variables (.env)

```
# Flask
FLASK_ENV=development
SECRET_KEY=your-secret-key-change-in-production

# Database
DATABASE_URL=sqlite:///visionattend.db

# Face Recognition
RECOGNITION_THRESHOLD=0.6
FACE_DETECTION_CONFIDENCE=0.5

# Camera
CAMERA_INDEX=0
FRAME_SKIP=5
RECOGNITION_INTERVAL=2
ATTENDANCE_COOLDOWN=300

# Admin
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5000
```

## Face Recognition Pipeline

```
Image Input
    ↓
Face Detection (DeepFace extract_faces)
    ├─ No faces? → Error
    ├─ Multiple faces? → Error
    └─ One face found → Continue
    ↓
Face Extraction & Alignment
    ↓
Embedding Generation (Facenet512)
    ├─ Creates 512-dimensional vector
    └─ Represents unique facial features
    ↓
Load Registered User Embeddings
    ↓
Calculate Distance Metrics
    ├─ Euclidean distance
    └─ Compare with threshold (default: 0.6)
    ↓
Identity Resolution
    ├─ Match found? → Return user + confidence
    └─ No match? → Return "Unknown"
    ↓
Attendance Creation
    ├─ Check for duplicates
    ├─ Apply cooldown
    └─ Record in database
```

## Testing

Run tests:
```bash
cd backend
python -m pytest tests/ -v
```

Tests cover:
- Health endpoint
- User CRUD operations
- Attendance marking
- Duplicate prevention
- Dashboard statistics

## Usage Examples

### 1. Register a New User
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": "STU001",
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "department": "Computer Science"
  }'
```

### 2. Register User Face
```bash
curl -X POST http://localhost:5000/api/recognition/register \
  -F "user_id=1" \
  -F "image=@/path/to/face.jpg"
```

### 3. Identify Person
```bash
curl -X POST http://localhost:5000/api/recognition/identify \
  -F "image=@/path/to/unknown_face.jpg"
```

### 4. Mark Attendance
```bash
curl -X POST http://localhost:5000/api/attendance/mark \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1}'
```

### 5. Get Dashboard Summary
```bash
curl http://localhost:5000/api/dashboard/summary
```

## Project Structure

```
VisionAttend/
├── backend/
│   ├── api/
│   │   ├── health.py
│   │   ├── users.py
│   │   ├── recognition.py
│   │   ├── attendance.py
│   │   ├── dashboard.py
│   │   └── __init__.py
│   ├── services/
│   │   ├── user_service.py
│   │   ├── recognition_service.py
│   │   ├── attendance_service.py
│   │   ├── dashboard_service.py
│   │   └── __init__.py
│   ├── ml/
│   │   ├── detector.py
│   │   ├── embedding.py
│   │   ├── matcher.py
│   │   ├── resolver.py
│   │   └── __init__.py
│   ├── database/
│   │   ├── models.py
│   │   ├── init.py
│   │   └── __init__.py
│   ├── config/
│   │   ├── settings.py
│   │   └── __init__.py
│   ├── utils/
│   │   ├── errors.py
│   │   ├── validation.py
│   │   ├── helpers.py
│   │   └── __init__.py
│   ├── main.py
│   ├── wsgi.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── tests/
│   ├── backend/
│   │   └── test_api.py
│   └── integration/
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── INTERVIEW_NOTES.md
│   └── screenshots/
│
├── .env.example
├── .gitignore
└── README.md
```

## Security Considerations

### Current Implementation
- Secrets stored in `.env` (never committed)
- Input validation on all endpoints
- CORS configuration for frontend
- SQL injection prevention via SQLAlchemy ORM
- Face embeddings not exposed in API responses

### Production Recommendations
- Use HTTPS
- Implement proper authentication/authorization
- Rate limiting on API endpoints
- Secure credential storage (environment variables or secrets manager)
- Regular security audits
- GDPR/privacy compliance for biometric data
- Database encryption at rest

## Known Limitations

1. **Face Embeddings Storage**: Currently stored as JSON in database; for large-scale production, consider vector databases
2. **Single Face Requirement**: System rejects images with multiple faces or no faces
3. **Lighting Sensitivity**: Face recognition performance affected by poor lighting
4. **Camera Dependency**: Real-time recognition requires camera access
5. **Threshold Tuning**: Recognition threshold (0.6 default) may need adjustment for specific use cases
6. **Scalability**: SQLite suitable for development; PostgreSQL recommended for production

## Future Improvements

1. **Multi-face Recognition**: Support identifying multiple people in same frame
2. **Live Camera Feed**: Real-time camera integration in frontend
3. **Mobile App**: React Native or Flutter mobile application
4. **Advanced Analytics**: Attendance patterns, trend analysis, predictions
5. **Notifications**: SMS/Email alerts for attendance
6. **Integration**: LMS/ERP system integration
7. **Performance**: Caching layer (Redis), async task queue (Celery)
8. **UI Improvements**: Dark mode, advanced filtering, data visualizations
9. **Biometric Variants**: Palm recognition, iris recognition
10. **Explainability**: Visualization of why face was/wasn't recognized

## Open-Source Attribution

This project builds upon and integrates:

### ML/Computer Vision
- **DeepFace** (deepface): Facebook's open-source deep learning library
  - GitHub: https://github.com/serengil/deepface
  - License: MIT
  - Used for: Face detection, facial recognition, embedding generation

- **OpenCV** (opencv-python): Open Computer Vision Library
  - GitHub: https://github.com/opencv/opencv
  - License: Apache 2.0
  - Used for: Image processing, frame manipulation, camera access

- **NumPy**: Numerical computing library
  - GitHub: https://github.com/numpy/numpy
  - License: BSD
  - Used for: Array operations, embeddings

### Backend
- **Flask**: Micro web framework for Python
  - GitHub: https://github.com/pallets/flask
  - License: BSD
  - Used for: Web API and routing

- **SQLAlchemy**: Python ORM
  - GitHub: https://github.com/sqlalchemy/sqlalchemy
  - License: MIT
  - Used for: Database abstraction and models

### Frontend
- **React**: JavaScript library for user interfaces
  - GitHub: https://github.com/facebook/react
  - License: MIT
  - Used for: Frontend application

- **Vite**: Frontend build tool
  - GitHub: https://github.com/vitejs/vite
  - License: MIT
  - Used for: Fast build and dev server

## My Contributions (This Version)

### Architecture & Organization
- Designed complete project architecture with separation of concerns
- Created modular backend structure with services layer
- Established clear API/ML/Database boundaries
- Implemented configuration management system

### Backend Implementation
- Built complete Flask application with blueprints
- Created 5 major services (user, attendance, recognition, dashboard, auth)
- Implemented comprehensive error handling and validation
- Designed database schema with proper relationships
- Created ML services layer with detector, embedding, and matcher components

### Frontend Implementation
- Built modern React single-page application
- Created 5 main pages (Dashboard, Register, Recognition, History, Users)
- Designed responsive UI with professional styling
- Implemented API integration layer with Axios
- Built real-time components for camera and form handling

### Database Design
- Created optimized schema with indexed fields
- Implemented relationship management
- Added automatic timestamping and soft deletes
- Designed for scalability (SQLite → PostgreSQL migration ready)

### ML/CV Integration
- Separated ML logic into reusable services
- Implemented configurable face detection and embedding
- Created similarity matching with Euclidean distance
- Built identity resolution pipeline
- Implemented duplicate attendance prevention

### Testing & Quality
- Created comprehensive test suite
- Implemented input validation on all endpoints
- Added error handling throughout application
- Ensured code organization and clarity

### Documentation
- Wrote complete README with features and setup
- Created architecture documentation
- Documented all API endpoints
- Added code comments and docstrings
- Provided usage examples

## Deployment

### Local Development
Already covered in Installation section.

### Docker (Optional)
Create `Dockerfile` for containerization:
```dockerfile
FROM python:3.10-slim

WORKDIR /app
COPY backend/requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ .

CMD ["python", "main.py"]
```

### Production (Gunicorn + Nginx)
```bash
# Install Gunicorn
pip install gunicorn

# Run with Gunicorn
gunicorn --workers 4 --bind 0.0.0.0:5000 wsgi:app
```

## License

VisionAttend integrates multiple open-source components. Each component retains its original license:
- DeepFace and OpenCV: MIT and Apache 2.0
- Flask, SQLAlchemy, React, Vite: MIT and BSD

This project itself is provided as-is for educational and personal use.

## Support

For issues and questions:
1. Check existing documentation
2. Review API error messages
3. Check logs in backend console
4. Verify configuration in `.env`
5. Ensure all dependencies are installed

---

**VisionAttend** - Making attendance tracking intelligent, automated, and accessible.
