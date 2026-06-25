import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Pagination } from '../components/common/Pagination';
import { Loader2, ShieldAlert, Activity, ArrowRight, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';

export const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);

  // Filters
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');

  // Expand state
  const [expandedRow, setExpandedRow] = useState(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await api.get('/audit-logs', {
        params: { page, limit: 10, action: actionFilter, entity: entityFilter }
      });

      const logsData = Array.isArray(response?.data) ? response.data : [];
      const paginationData = response?.pagination || null;

      setLogs(logsData);
      setPagination(paginationData);
    } catch (error) {
      console.error(error);
      setLogs([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, actionFilter, entityFilter]);

  const getActionColor = (action) => {
    switch (action?.toUpperCase()) {
      case 'CREATE': return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30';
      case 'UPDATE': return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30';
      case 'DELETE': return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30';
      default: return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-800';
    }
  };

  const formatLogTimestamp = (log) => {
    const rawTimestamp = log?.created_at || log?.createdAt || log?.timestamp;
    if (!rawTimestamp) return '—';

    const parsedDate = new Date(rawTimestamp);
    return Number.isNaN(parsedDate.getTime()) ? '—' : format(parsedDate, 'MMM dd yyyy, HH:mm:ss');
  };

  const getLogUserName = (log) => {
    if (!log?.user) return 'System';

    const firstName = log.user.first_name || log.user.firstName || '';
    const lastName = log.user.last_name || log.user.lastName || '';
    const fullName = [firstName, lastName].filter(Boolean).join(' ');

    return fullName || 'System';
  };

  const DataDiff = ({ oldData, newData }) => {
    if (!oldData && !newData) return <div className="text-gray-500 italic">No data recorded</div>;

    return (
      <div className="grid grid-cols-2 gap-4 mt-2 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center">
            <ArrowLeft className="h-3 w-3 mr-1 text-red-500" /> Old Values
          </h4>
          <pre className="text-xs bg-white dark:bg-dark-card p-2 rounded border border-gray-200 dark:border-gray-700 overflow-x-auto text-red-700 dark:text-red-400">
            {oldData ? JSON.stringify(oldData, null, 2) : 'null'}
          </pre>
        </div>
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center">
            <ArrowRight className="h-3 w-3 mr-1 text-green-500" /> New Values
          </h4>
          <pre className="text-xs bg-white dark:bg-dark-card p-2 rounded border border-gray-200 dark:border-gray-700 overflow-x-auto text-green-700 dark:text-green-400">
            {newData ? JSON.stringify(newData, null, 2) : 'null'}
          </pre>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <ShieldAlert className="mr-2 h-6 w-6 text-red-500" />
            System Audit Logs
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Monitor and trace all sensitive system operations.
          </p>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {/* Filters */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex flex-wrap gap-4 items-end">
          <div className="min-w-[150px]">
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Action</label>
            <select
              className="input-field text-sm py-2"
              value={actionFilter}
              onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Actions</option>
              <option value="CREATE">Create</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
            </select>
          </div>
          <div className="min-w-[150px]">
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Entity</label>
            <select
              className="input-field text-sm py-2"
              value={entityFilter}
              onChange={(e) => { setEntityFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Entities</option>
              <option value="USER">User</option>
              <option value="ATTENDANCE">Attendance</option>
              <option value="CORRECTION">Correction</option>
              <option value="RULES">Rules</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Timestamp</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Action</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Entity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Entity ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Details</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary-500 mx-auto" />
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No audit logs found.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <React.Fragment key={log.id}>
                    <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {formatLogTimestamp(log)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {getLogUserName(log)}
                        </div>
                        {log.user && <div className="text-xs text-gray-500">{log.user.email}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getActionColor(log.action)}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-mono">
                        {log.entity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {log.entity_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => setExpandedRow(expandedRow === log.id ? null : log.id)}
                          className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 flex items-center"
                        >
                          <Activity className="h-4 w-4 mr-1" />
                          {expandedRow === log.id ? 'Hide Diff' : 'View Diff'}
                        </button>
                      </td>
                    </tr>
                    {expandedRow === log.id && (
                      <tr>
                        <td colSpan="6" className="px-6 pb-4 pt-0">
                          <DataDiff oldData={log.old_data} newData={log.new_data} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    </div>
  );
};