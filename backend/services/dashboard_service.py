"""
Dashboard service - aggregates statistics and dashboard data.
"""

from database.models import db, User, Attendance
from datetime import date, datetime, timedelta
import logging

logger = logging.getLogger(__name__)


class DashboardService:
    """Provides dashboard statistics and data."""
    
    def __init__(self, config=None):
        """Initialize dashboard service."""
        self.config = config
    
    def get_dashboard_summary(self):
        """
        Get complete dashboard summary.
        
        Returns:
            Dictionary with dashboard statistics
        """
        try:
            return {
                'total_users': self.get_total_users(),
                'registered_faces': self.get_registered_faces(),
                'todays_attendance': self.get_todays_attendance_stats(),
                'this_weeks_attendance': self.get_weekly_attendance_stats(),
                'recent_attendance': self.get_recent_attendance_records(limit=10),
            }
        except Exception as e:
            logger.error(f"Error getting dashboard summary: {e}")
            return {}
    
    def get_total_users(self):
        """Get count of active users."""
        try:
            return User.query.filter_by(is_active=True).count()
        except Exception as e:
            logger.error(f"Error getting user count: {e}")
            return 0
    
    def get_registered_faces(self):
        """Get count of users with registered faces."""
        try:
            return User.query.filter_by(is_active=True).filter(
                User.face_embedding.isnot(None)
            ).count()
        except Exception as e:
            logger.error(f"Error getting registered faces: {e}")
            return 0
    
    def get_todays_attendance_stats(self):
        """Get today's attendance statistics."""
        try:
            today = date.today()
            query = Attendance.query.filter_by(date=today)
            
            total = query.count()
            total_users = User.query.filter_by(is_active=True).count()
            present = query.filter_by(status='Present').count()
            absent = total_users - total if total < total_users else 0
            
            attendance_rate = (present / total_users * 100) if total_users > 0 else 0
            
            return {
                'total_marked': total,
                'present': present,
                'absent': absent,
                'attendance_rate': f"{attendance_rate:.1f}%",
            }
        except Exception as e:
            logger.error(f"Error getting today's stats: {e}")
            return {}
    
    def get_weekly_attendance_stats(self):
        """Get this week's attendance statistics."""
        try:
            today = date.today()
            week_start = today - timedelta(days=today.weekday())
            
            query = Attendance.query.filter(
                Attendance.date >= week_start,
                Attendance.date <= today
            )
            
            stats_by_date = {}
            for attendance in query.all():
                date_str = attendance.date.strftime('%Y-%m-%d')
                if date_str not in stats_by_date:
                    stats_by_date[date_str] = {'present': 0, 'total': 0}
                
                stats_by_date[date_str]['total'] += 1
                if attendance.status == 'Present':
                    stats_by_date[date_str]['present'] += 1
            
            return stats_by_date
        except Exception as e:
            logger.error(f"Error getting weekly stats: {e}")
            return {}
    
    def get_recent_attendance_records(self, limit=10):
        """Get recent attendance records."""
        try:
            records = Attendance.query.order_by(
                Attendance.timestamp.desc()
            ).limit(limit).all()
            
            return [record.to_dict() for record in records]
        except Exception as e:
            logger.error(f"Error getting recent attendance: {e}")
            return []
    
    def get_user_statistics(self, user_id):
        """Get statistics for a specific user."""
        try:
            user = User.query.get(user_id)
            if not user:
                return None, "User not found"
            
            total_days_marked = Attendance.query.filter_by(
                user_id=user_id,
                status='Present'
            ).count()
            
            this_month = Attendance.query.filter(
                Attendance.user_id == user_id,
                Attendance.date >= date.today().replace(day=1)
            ).count()
            
            total_days = Attendance.query.filter_by(user_id=user_id).count()
            
            return {
                'user_id': user_id,
                'name': user.name,
                'total_present': total_days_marked,
                'this_month': this_month,
                'total_records': total_days,
            }, None
        except Exception as e:
            logger.error(f"Error getting user statistics: {e}")
            return None, f"Error: {str(e)}"
