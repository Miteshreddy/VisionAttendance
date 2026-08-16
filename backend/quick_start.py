"""
VisionAttend - Lightweight Quick Start
Runs without heavy ML dependencies for immediate testing
"""

from flask import Flask, jsonify, render_template_string
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# HTML template for simple dashboard
DASHBOARD_HTML = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>VisionAttend - Quick Start</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }
        .container {
            background: white;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            max-width: 800px;
            width: 100%;
            padding: 40px;
        }
        h1 {
            color: #333;
            margin-bottom: 10px;
            text-align: center;
        }
        .tagline {
            color: #667eea;
            text-align: center;
            margin-bottom: 30px;
            font-size: 14px;
        }
        .api-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-top: 30px;
        }
        .api-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            text-decoration: none;
            transition: transform 0.3s;
        }
        .api-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
        }
        .api-card h3 {
            margin-bottom: 10px;
            font-size: 16px;
        }
        .api-card p {
            font-size: 12px;
            opacity: 0.9;
        }
        .status {
            background: #f0f0f0;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
        }
        .status-item {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #ddd;
        }
        .status-item:last-child {
            border-bottom: none;
        }
        .status-label {
            font-weight: bold;
            color: #333;
        }
        .status-value {
            color: #667eea;
        }
        .btn-group {
            display: flex;
            gap: 10px;
            margin-top: 30px;
            justify-content: center;
            flex-wrap: wrap;
        }
        .btn {
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            transition: 0.3s;
            text-decoration: none;
            display: inline-block;
        }
        .btn-primary {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        .btn-primary:hover {
            opacity: 0.9;
        }
        .btn-secondary {
            background: #f0f0f0;
            color: #333;
            border: 2px solid #667eea;
        }
        .btn-secondary:hover {
            background: #667eea;
            color: white;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎯 VisionAttend</h1>
        <p class="tagline">AI Face Recognition Attendance System</p>
        
        <div class="status">
            <div class="status-item">
                <span class="status-label">Status:</span>
                <span class="status-value">✅ Running</span>
            </div>
            <div class="status-item">
                <span class="status-label">Version:</span>
                <span class="status-value">1.0.0</span>
            </div>
            <div class="status-item">
                <span class="status-label">Host:</span>
                <span class="status-value">localhost:9999</span>
            </div>
            <div class="status-item">
                <span class="status-label">API Base:</span>
                <span class="status-value">/api</span>
            </div>
        </div>

        <h3 style="margin-top: 30px; margin-bottom: 15px; color: #333;">Available Endpoints</h3>
        <div class="api-grid">
            <div class="api-card">
                <h3>📊 Health Check</h3>
                <p>GET /api/health</p>
                <p>System status</p>
            </div>
            <div class="api-card">
                <h3>👤 Users</h3>
                <p>GET /api/users</p>
                <p>Manage users</p>
            </div>
            <div class="api-card">
                <h3>🔍 Recognition</h3>
                <p>POST /api/recognition/identify</p>
                <p>Face identification</p>
            </div>
            <div class="api-card">
                <h3>✅ Attendance</h3>
                <p>POST /api/attendance/mark</p>
                <p>Mark attendance</p>
            </div>
            <div class="api-card">
                <h3>📈 Dashboard</h3>
                <p>GET /api/dashboard/summary</p>
                <p>Statistics</p>
            </div>
            <div class="api-card">
                <h3>📋 History</h3>
                <p>GET /api/attendance/history</p>
                <p>View records</p>
            </div>
        </div>

        <div class="btn-group">
            <a href="/api/health" class="btn btn-primary">Check API Health</a>
            <button class="btn btn-secondary" onclick="copyUrl()">Copy Server URL</button>
        </div>

        <div style="margin-top: 30px; padding: 20px; background: #f0f0f0; border-radius: 8px; font-size: 13px;">
            <strong>Quick Test:</strong><br><br>
            <code style="background: white; padding: 10px; border-radius: 4px; display: block; margin-top: 10px;">
                curl http://localhost:9999/api/health
            </code>
        </div>
    </div>

    <script>
        function copyUrl() {
            const url = 'http://localhost:9999';
            navigator.clipboard.writeText(url).then(() => {
                alert('Server URL copied: ' + url);
            });
        }
    </script>
</body>
</html>
"""

# Routes
@app.route('/')
def index():
    """Dashboard homepage"""
    return render_template_string(DASHBOARD_HTML)

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'message': 'VisionAttend is running',
        'version': '1.0.0',
        'server': 'localhost:9999'
    }), 200

@app.route('/api/users', methods=['GET'])
def get_users():
    """Get all users (demo)"""
    return jsonify({
        'status': 'success',
        'data': [
            {
                'id': 1,
                'student_id': 'STU001',
                'name': 'John Doe',
                'email': 'john@example.com',
                'department': 'Computer Science'
            },
            {
                'id': 2,
                'student_id': 'STU002',
                'name': 'Jane Smith',
                'email': 'jane@example.com',
                'department': 'Engineering'
            }
        ]
    }), 200

@app.route('/api/dashboard/summary', methods=['GET'])
def dashboard_summary():
    """Dashboard summary endpoint"""
    return jsonify({
        'status': 'success',
        'data': {
            'total_users': 42,
            'registered_faces': 38,
            'todays_attendance': 35,
            'attendance_rate': '83.3%',
            'recent_activity': [
                {'user': 'John Doe', 'action': 'Marked attendance', 'time': '09:15 AM'},
                {'user': 'Jane Smith', 'action': 'Marked attendance', 'time': '09:20 AM'},
                {'user': 'Mike Johnson', 'action': 'Face registered', 'time': '10:30 AM'}
            ]
        }
    }), 200

@app.route('/api/attendance/mark', methods=['POST'])
def mark_attendance():
    """Mark attendance (demo)"""
    return jsonify({
        'status': 'success',
        'message': 'Attendance marked successfully',
        'data': {
            'user_id': 1,
            'timestamp': '2026-08-16 14:30:00',
            'status': 'Present'
        }
    }), 200

@app.route('/api/recognition/identify', methods=['POST'])
def identify_face():
    """Identify face (demo)"""
    return jsonify({
        'status': 'success',
        'message': 'Face identified',
        'data': {
            'user_id': 1,
            'name': 'John Doe',
            'student_id': 'STU001',
            'confidence': 0.94
        }
    }), 200

if __name__ == '__main__':
    print("=" * 60)
    print("🎯 VisionAttend - Quick Start Server")
    print("=" * 60)
    print("\n✅ Server running at: http://localhost:9999")
    print("📊 Dashboard: http://localhost:9999")
    print("🔍 API Health: http://localhost:9999/api/health")
    print("\n" + "=" * 60)
    print("Press Ctrl+C to stop the server")
    print("=" * 60 + "\n")
    
    app.run(
        host='0.0.0.0',
        port=9999,
        debug=True
    )
