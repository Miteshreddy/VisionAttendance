"""
Attendance service - handles attendance recording and querying.
"""

from database.models import db, Attendance, User
from datetime import datetime, date, timedelta
import logging

logger = logging.getLogger(__name__)


class AttendanceService:
    """Manages attendance operations."""
    
    def __init__(self, config=None):
        """Initialize attendance service."""
        self.config = config
        self.cooldown = getattr(config, 'ATTENDANCE_COOLDOWN', 300) if config else 300
    
    def mark_attendance(self, user_id, status='Present', match_score=None, recognition_method='camera'):
        """
        Mark attendance for a user.
        
        Args:
            user_id: User ID
            status: Attendance status (Present, Absent, Late)
            match_score: Face match confidence score (0-1)
            recognition_method: How attendance was recorded (camera, upload, manual)
        
        Returns:
            Tuple (attendance: Attendance, error: str or None)
        """
        try:
            user = User.query.get(user_id)
            if not user:
                return None, "User not found"
            
            # Check if already marked today
            today = date.today()
            existing = Attendance.query.filter_by(
                user_id=user_id,
                date=today
            ).first()
            
            if existing:
                return existing, "Already marked today"
            
            # Check cooldown (prevent multiple marks in short time)
            now = datetime.utcnow()
            recent = Attendance.query.filter(
                Attendance.user_id == user_id,
                Attendance.timestamp > (now - timedelta(seconds=self.cooldown))
            ).first()
            
            if recent:
                return recent, "Attendance already recorded within cooldown period"
            
            # Create attendance record
            attendance = Attendance(
                user_id=user_id,
                date=today,
                timestamp=now,
                status=status,
                match_score=match_score,
                recognition_method=recognition_method
            )
            
            db.session.add(attendance)
            db.session.commit()
            
            logger.info(f"Marked attendance for user {user_id}: {status}")
            return attendance, None
        
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error marking attendance: {e}")
            return None, f"Error: {str(e)}"
    
    def get_todays_attendance(self):
        """
        Get all attendance records for today.
        
        Returns:
            List of Attendance records
        """
        try:
            today = date.today()
            return Attendance.query.filter_by(date=today).all()
        except Exception as e:
            logger.error(f"Error getting today's attendance: {e}")
            return []
    
    def get_attendance_history(self, user_id=None, start_date=None, end_date=None, 
                               skip=0, limit=50):
        """
        Get attendance history with filtering.
        
        Args:
            user_id: Filter by user (optional)
            start_date: Filter from date (optional)
            end_date: Filter to date (optional)
            skip: Pagination offset
            limit: Pagination limit
        
        Returns:
            Tuple (records: list, total: int)
        """
        try:
            query = Attendance.query
            
            if user_id:
                query = query.filter_by(user_id=user_id)
            
            if start_date:
                query = query.filter(Attendance.date >= start_date)
            
            if end_date:
                query = query.filter(Attendance.date <= end_date)
            
            total = query.count()
            
            records = query.order_by(Attendance.timestamp.desc())\
                           .offset(skip)\
                           .limit(limit)\
                           .all()
            
            return records, total
        
        except Exception as e:
            logger.error(f"Error getting attendance history: {e}")
            return [], 0
    
    def get_user_attendance_date_range(self, user_id, days=7):
        """Get attendance for user in last N days."""
        try:
            cutoff_date = date.today() - timedelta(days=days)
            records = Attendance.query.filter(
                Attendance.user_id == user_id,
                Attendance.date >= cutoff_date
            ).order_by(Attendance.date.desc()).all()
            
            return records
        except Exception as e:
            logger.error(f"Error getting user attendance range: {e}")
            return []
    
    def get_attendance_stats_today(self):
        """Get attendance statistics for today."""
        try:
            today = date.today()
            query = Attendance.query.filter_by(date=today)
            
            total_marked = query.count()
            present_count = query.filter_by(status='Present').count()
            absent_count = query.filter_by(status='Absent').count()
            late_count = query.filter_by(status='Late').count()
            
            return {
                'total_marked': total_marked,
                'present': present_count,
                'absent': absent_count,
                'late': late_count,
            }
        except Exception as e:
            logger.error(f"Error getting attendance stats: {e}")
            return {}
    
    def export_attendance_csv(self, start_date=None, end_date=None, user_id=None):
        """
        Export attendance records as CSV format.
        
        Returns:
            List of dictionaries suitable for CSV export
        """
        try:
            records, _ = self.get_attendance_history(user_id, start_date, end_date, limit=10000)
            
            csv_data = []
            for record in records:
                csv_data.append({
                    'Name': record.user.name if record.user else 'N/A',
                    'Student ID': record.user.student_id if record.user else 'N/A',
                    'Department': record.user.department if record.user else 'N/A',
                    'Date': record.date.strftime('%Y-%m-%d') if record.date else '',
                    'Time': record.timestamp.strftime('%H:%M:%S') if record.timestamp else '',
                    'Status': record.status,
                    'Match Score': f"{record.match_score:.2f}" if record.match_score else 'N/A',
                })
            
            return csv_data
        except Exception as e:
            logger.error(f"Error exporting attendance: {e}")
            return []
