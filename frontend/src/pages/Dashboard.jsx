import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { StatCard } from '../components/dashboard/StatCard';
import { AttendanceChart } from '../components/dashboard/AttendanceChart';
import { Loader2, Users, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/attendance/dashboard-stats');
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  const isAdminOrHr = user?.role === 'admin' || user?.role === 'hr';
  const todayStats = stats?.today || {};
  const weeklyData = stats?.weekly || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.first_name}! 👋
        </h2>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {isAdminOrHr ? (
        <>
          {/* Admin / HR Stats View */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Present Today"
              value={todayStats.present_count || 0}
              icon={CheckCircle}
              colorClass="bg-emerald-500"
            />
            <StatCard
              title="Total Absent Today"
              value={todayStats.absent_count || 0}
              icon={XCircle}
              colorClass="bg-red-500"
            />
            <StatCard
              title="Late Arrivals"
              value={todayStats.late_count || 0}
              icon={AlertTriangle}
              colorClass="bg-amber-500"
            />
            <StatCard
              title="Half Days"
              value={todayStats.half_day_count || 0}
              icon={Clock}
              colorClass="bg-blue-500"
            />
          </div>
        </>
      ) : (
        <>
          {/* Employee Stats View - derived from weekly data */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Weekly Hours"
              value={weeklyData.reduce((acc, curr) => acc + (parseFloat(curr.working_hours) || 0), 0).toFixed(1)}
              icon={Clock}
              colorClass="bg-primary-500"
            />
            <StatCard
              title="Days Present"
              value={weeklyData.filter(d => d.status === 'present').length}
              icon={CheckCircle}
              colorClass="bg-emerald-500"
            />
            <StatCard
              title="Late Arrivals"
              value={weeklyData.filter(d => d.status === 'late').length}
              icon={AlertTriangle}
              colorClass="bg-amber-500"
            />
          </div>
        </>
      )}

      {/* Chart Section */}
      <div className="mt-8">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            {isAdminOrHr ? 'Company Attendance Overview (Coming Soon)' : 'Your Weekly Attendance Overview'}
          </h3>
          {weeklyData.length > 0 ? (
            <AttendanceChart data={weeklyData} />
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
              No attendance data available for the past 7 days.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};