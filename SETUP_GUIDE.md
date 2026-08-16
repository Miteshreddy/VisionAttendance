# VisionAttend - AI Face Recognition Attendance System

A complete full-stack application for marking attendance using AI-powered face recognition. Simply open the website, and your face is recognized and attendance is automatically marked.

## Features

✨ **Real-time Face Recognition** - Uses DeepFace (Facenet512) for accurate face identification
📷 **Live Camera Feed** - Direct webcam integration with instant face detection
✅ **Automatic Attendance Marking** - No manual input required
📊 **Today's Attendance Display** - Real-time list of marked attendance
🚀 **Single Page Application** - One-click access, no authentication needed
⚡ **Fast & Responsive** - Optimized frame processing and recognition pipeline

## System Architecture

### Frontend
- **Framework**: React 18 with Vite
- **Camera**: WebRTC getUserMedia API
- **Port**: http://localhost:3000
- **Features**:
  - Live camera feed
  - Real-time face detection status
  - Recognition results display
  - Today's attendance list

### Backend
- **Framework**: Flask (Python)
- **Port**: http://localhost:9999
- **Database**: SQLite (visionattend.db)
- **API Endpoints**:
  - `GET  /api/health` - Health check
  - `POST /api/recognition/identify` - Face identification
  - `POST /api/attendance/mark` - Mark attendance
  - `GET  /api/attendance/today` - Today's attendance

### Face Recognition Pipeline
1. **Detection**: OpenCV with DeepFace
2. **Embedding**: Facenet512 model (512-dimensional vectors)
3. **Matching**: Euclidean distance comparison
4. **Threshold**: Configurable confidence threshold (default 0.6)

## Quick Start

### Windows
```bash
# Navigate to project root and run:
START_DEV.bat
```

This will:
1. Set up Python virtual environment and install dependencies
2. Create test users in database
3. Start backend on http://localhost:9999
4. Install Node dependencies
5. Start frontend on http://localhost:3000

### Linux / macOS
```bash
chmod +x start_dev.sh
./start_dev.sh
```

## Usage

1. **Open Browser**: Navigate to `http://localhost:3000`
2. **Camera Access**: Grant camera permission when prompted
3. **Face Recognition**: 
   - Point camera at your face
   - Wait for face detection (2-second processing interval)
   - Recognition result appears automatically
4. **Attendance**: 
   - On successful recognition, attendance is marked instantly
   - Confirmation message shows timestamp
   - Duplicate marking prevented (one entry per day)

## Test Users (Pre-populated in Database)

| Name | Student ID | Department |
|------|-----------|-----------|
| Mitesh Reddy | STU001 | Computer Science |
| Priya Singh | STU002 | Engineering |
| Rahul Kumar | STU003 | Computer Science |
| Sarah Johnson | STU004 | Data Science |
| Ahmed Hassan | STU005 | Engineering |

> Note: In a production environment, face images would be captured during registration. For testing, mock embeddings are used. To use real faces, capture images during registration and process through the embedding pipeline.

## API Endpoints

### Recognition
```
POST /api/recognition/identify
Content-Type: multipart/form-data

Response:
{
  "status": "success",
  "identified": true,
  "user": {
    "id": 1,
    "name": "Mitesh Reddy",
    "student_id": "STU001",
    "department": "Computer Science"
  },
  "confidence": 0.92,
  "message": "Recognized: Mitesh Reddy"
}
```

### Mark Attendance
```
POST /api/attendance/mark
Content-Type: application/json

Body:
{
  "user_id": 1,
  "match_score": 0.92,
  "recognition_method": "camera"
}

Response:
{
  "status": "success",
  "message": "Attendance marked successfully",
  "data": {
    "id": 1,
    "user_id": 1,
    "date": "2026-08-16",
    "timestamp": "2026-08-16T09:30:45.123456",
    "status": "Present"
  }
}
```

### Get Today's Attendance
```
GET /api/attendance/today

Response:
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "user_name": "Mitesh Reddy",
      "student_id": "STU001",
      "timestamp": "2026-08-16T09:30:45.123456",
      "status": "Present"
    }
  ],
  "count": 1
}
```

## Configuration

### Backend Settings
Edit `backend/config/settings.py`:

```python
# Face Recognition
RECOGNITION_THRESHOLD = 0.6          # Lower = stricter matching
FACE_DETECTION_CONFIDENCE = 0.5      # Minimum detection confidence

# Camera
FRAME_SKIP = 5                       # Process every Nth frame
RECOGNITION_INTERVAL = 2.0           # Seconds between recognitions
ATTENDANCE_COOLDOWN = 300            # Seconds before re-marking
CAMERA_INDEX = 0                     # Webcam device index
```

### Environment Variables
Create `.env` file in backend directory:

```
FLASK_ENV=development
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///visionattend.db
RECOGNITION_THRESHOLD=0.6
FACE_DETECTION_CONFIDENCE=0.5
FRAME_SKIP=5
RECOGNITION_INTERVAL=2.0
ATTENDANCE_COOLDOWN=300
CAMERA_INDEX=0
CORS_ORIGINS=http://localhost:3000,http://localhost:5000
```

## Database Structure

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  student_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120),
  department VARCHAR(100),
  face_embedding TEXT,           -- JSON string of 512-dim vector
  profile_image VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW()
)
```

### Attendance Table
```sql
CREATE TABLE attendance (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  date DATE NOT NULL,
  timestamp DATETIME NOT NULL,
  status VARCHAR(20) DEFAULT 'Present',  -- Present, Absent, Late
  match_score FLOAT,                     -- Face recognition confidence (0-1)
  recognition_method VARCHAR(50),        -- camera, upload, manual
  created_at DATETIME DEFAULT NOW()
)
```

### Faces Table
```sql
CREATE TABLE faces (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  embedding TEXT NOT NULL,        -- JSON string of 512-dim vector
  source_image VARCHAR(255),
  is_primary BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT NOW()
)
```

## Troubleshooting

### Camera Not Working
1. Check browser permissions for camera access
2. Ensure only one application is using the camera
3. Try a different browser
4. Restart the application

### Face Not Recognized
1. Ensure face is clearly visible and well-lit
2. Position face at normal angle (not extreme angles)
3. Wait for 2-second processing interval
4. Check that user exists in database with registered face

### Slow Recognition
1. Check CPU usage
2. Reduce frame resolution if needed
3. Increase FRAME_SKIP or RECOGNITION_INTERVAL in config
4. Ensure backend is running on same machine or low-latency network

### Backend Connection Error
1. Verify backend is running: `http://localhost:9999/api/health`
2. Check CORS settings in backend/config/settings.py
3. Verify frontend CORS_ORIGINS includes frontend URL
4. Check firewall settings

### Database Issues
1. Delete `visionattend.db` to reset
2. Run `populate_db.py` to recreate with test users
3. Check database permissions

## File Structure

```
VisionAttend/
├── backend/
│   ├── main.py              # Flask app entry point
│   ├── populate_db.py       # Database initialization with test users
│   ├── requirements.txt     # Python dependencies
│   ├── config/
│   │   └── settings.py      # Configuration management
│   ├── database/
│   │   ├── models.py        # SQLAlchemy models
│   │   └── init.py
│   ├── ml/
│   │   ├── detector.py      # Face detection (OpenCV + DeepFace)
│   │   ├── embedding.py     # Embedding generation (Facenet512)
│   │   ├── matcher.py       # Face matching (distance comparison)
│   │   └── resolver.py      # Complete recognition pipeline
│   ├── api/
│   │   ├── recognition.py   # Face recognition endpoints
│   │   ├── attendance.py    # Attendance marking endpoints
│   │   ├── users.py         # User management endpoints
│   │   └── health.py        # Health check endpoint
│   └── services/
│       ├── recognition_service.py
│       └── attendance_service.py
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main app component (single page)
│   │   ├── pages/
│   │   │   └── CameraAttendance.jsx  # Live camera interface
│   │   ├── services/
│   │   │   ├── api.js       # Axios client
│   │   │   └── endpoints.js # API endpoint definitions
│   │   └── styles/
│   │       ├── app.css
│   │       └── camera.css   # Camera interface styles
│   ├── package.json
│   └── vite.config.js       # Vite configuration with backend proxy
├── START_DEV.bat            # Windows startup script
├── start_dev.sh             # Linux/macOS startup script
└── README.md                # This file
```

## Dependencies

### Backend
- Flask 2.3.3 - Web framework
- Flask-SQLAlchemy 3.1.1 - ORM
- deepface 0.0.75 - Face recognition
- opencv-python 4.8.1.78 - Computer vision
- numpy 1.24.3 - Numerical computing
- Flask-CORS 4.0.0 - CORS support

### Frontend
- React 18.2.0 - UI framework
- Vite 5.0.0 - Build tool
- axios 1.6.0 - HTTP client
- date-fns 2.30.0 - Date utilities

## Performance Metrics

- **Face Detection**: ~100-200ms per frame (GPU accelerated)
- **Embedding Generation**: ~150-300ms per face
- **Face Matching**: <1ms against 100 users
- **Recognition Interval**: Configurable (default 2 seconds)
- **Attendance Cooldown**: Configurable (default 5 minutes)

## Security Considerations

1. **Camera Data**: Processed locally, not stored
2. **CORS**: Restricted to configured origins
3. **Database**: Use strong SECRET_KEY in production
4. **Face Embeddings**: Stored as JSON, can be encrypted if needed
5. **API**: Add authentication layer in production

## Future Enhancements

- [ ] Add login/authentication
- [ ] Multiple face registration per user
- [ ] Attendance history export
- [ ] Admin dashboard
- [ ] Real-time attendance statistics
- [ ] Mobile app support
- [ ] Cloud deployment
- [ ] GPU optimization with CUDA

## License

Proprietary - VisionAttend

## Support

For issues or questions, please refer to the troubleshooting section or contact the development team.

---

**Last Updated**: August 16, 2026
**Version**: 1.0.0
