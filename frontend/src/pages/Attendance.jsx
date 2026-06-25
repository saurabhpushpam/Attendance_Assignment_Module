import { useState, useEffect } from 'react';
import api from '../services/api';
import { ClockWidget } from '../components/attendance/ClockWidget';
import { StatusBadge } from '../components/common/Badge';
import { Loader2, Fingerprint, History, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export const Attendance = () => {
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchTodayRecord = async () => {
    try {
      const response = await api.get('/attendance/today');
      setTodayRecord(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodayRecord();
  }, []);

  const handleClockIn = async () => {
    setActionLoading(true);
    try {
      await api.post('/attendance/clock-in');
      toast.success('Successfully clocked in!');
      fetchTodayRecord();
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setActionLoading(false);
    }
  };

  const handleClockOut = async () => {
    setActionLoading(true);
    try {
      await api.post('/attendance/clock-out');
      toast.success('Successfully clocked out!');
      fetchTodayRecord();
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  const isClockedIn = todayRecord?.clock_in && !todayRecord?.clock_out;
  const isClockedOut = todayRecord?.clock_in && todayRecord?.clock_out;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Marking</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Record your daily attendance here.
          </p>
        </div>
      </div>

      <div className="card overflow-hidden">
        {/* Clock Section */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-8 mb-8 border border-gray-100 dark:border-gray-700">
          <ClockWidget />
          
          <div className="mt-8 flex justify-center">
            {isClockedOut ? (
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 mb-4">
                  <Fingerprint className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Shift Completed</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  You have successfully completed your attendance for today.
                </p>
              </div>
            ) : (
              <button
                onClick={isClockedIn ? handleClockOut : handleClockIn}
                disabled={actionLoading}
                className={`group relative w-48 h-48 rounded-full flex flex-col items-center justify-center text-white transition-all duration-300 shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-offset-2 disabled:opacity-75 disabled:cursor-not-allowed ${
                  isClockedIn 
                    ? 'bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 focus:ring-amber-500' 
                    : 'bg-gradient-to-br from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 focus:ring-primary-500'
                }`}
              >
                {actionLoading ? (
                  <Loader2 className="h-12 w-12 animate-spin mb-2" />
                ) : (
                  <Fingerprint className={`h-16 w-16 mb-2 transition-transform duration-300 group-hover:scale-110`} />
                )}
                <span className="text-xl font-bold tracking-wider">
                  {actionLoading ? 'PROCESSING...' : (isClockedIn ? 'CLOCK OUT' : 'CLOCK IN')}
                </span>
                
                {/* Ping animation ring */}
                {!actionLoading && (
                  <div className="absolute inset-0 rounded-full border-2 border-white opacity-20 animate-ping" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Today's Record Details */}
        <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Today's Record</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Clock In</p>
                <p className="font-semibold text-gray-900 dark:text-white text-lg">
                  {todayRecord?.clock_in ? new Date(todayRecord.clock_in).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:-- --'}
                </p>
              </div>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Clock Out</p>
                <p className="font-semibold text-gray-900 dark:text-white text-lg">
                  {todayRecord?.clock_out ? new Date(todayRecord.clock_out).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:-- --'}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Working Hours</p>
                <p className="font-semibold text-gray-900 dark:text-white text-lg">
                  {todayRecord?.working_hours ? `${todayRecord.working_hours} hrs` : '0 hrs'}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Status</p>
                <StatusBadge status={todayRecord?.status || 'absent'} />
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
            <Link 
              to="/history" 
              className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium flex items-center transition-colors"
            >
              <History className="h-4 w-4 mr-2" />
              View Full History
              <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};