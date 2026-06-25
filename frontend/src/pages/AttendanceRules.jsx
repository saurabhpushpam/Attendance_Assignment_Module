import { useState, useEffect } from 'react';
import api from '../services/api';
import { Loader2, Save, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

export const AttendanceRules = () => {
  const [rules, setRules] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchRules = async () => {
    try {
      const response = await api.get('/rules');
      setRules(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await api.put('/rules', {
        office_start_time: rules.office_start_time,
        office_end_time: rules.office_end_time,
        half_day_hours: parseFloat(rules.half_day_hours),
        full_day_hours: parseFloat(rules.full_day_hours)
      });
      toast.success('Attendance rules updated successfully');
      fetchRules(); // Refresh data to get format correctly
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <Settings className="mr-2 h-6 w-6 text-primary-500" />
            Attendance Rules
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Configure system-wide attendance calculation parameters.
          </p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 p-4 rounded-r-lg mb-6 text-sm text-amber-800 dark:text-amber-300">
            <strong>Note:</strong> Changes to these rules will only affect future attendance calculations. Past records will remain unchanged.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                Office Timings
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Office Start Time
                </label>
                <input
                  type="time"
                  required
                  className="input-field"
                  value={rules?.office_start_time || '09:00'}
                  onChange={(e) => setRules({ ...rules, office_start_time: e.target.value })}
                />
                <p className="mt-1 text-xs text-gray-500">Employees clocking in after this time will be marked as Late.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Office End Time
                </label>
                <input
                  type="time"
                  required
                  className="input-field"
                  value={rules?.office_end_time || '18:00'}
                  onChange={(e) => setRules({ ...rules, office_end_time: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                Hours Requirements
              </h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Half Day Hours
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="12"
                    required
                    className="input-field pr-12"
                    value={rules?.half_day_hours || 4}
                    onChange={(e) => setRules({ ...rules, half_day_hours: e.target.value })}
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
                    hrs
                  </div>
                </div>
                <p className="mt-1 text-xs text-gray-500">Minimum hours required for a half-day present.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Full Day Hours
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="16"
                    required
                    className="input-field pr-12"
                    value={rules?.full_day_hours || 8}
                    onChange={(e) => setRules({ ...rules, full_day_hours: e.target.value })}
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
                    hrs
                  </div>
                </div>
                <p className="mt-1 text-xs text-gray-500">Minimum hours required for a full-day present.</p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-200 dark:border-gray-800 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center px-6"
            >
              {saving ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <Save className="mr-2 h-5 w-5" />
              )}
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};