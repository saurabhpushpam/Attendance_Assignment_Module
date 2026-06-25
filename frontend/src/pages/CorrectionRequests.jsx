import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Pagination } from '../components/common/Pagination';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/Badge';
import { Loader2, Plus, Edit3 } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export const CorrectionRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form states
  const [createData, setCreateData] = useState({
    attendance_date: '',
    requested_clock_in: '',
    requested_clock_out: '',
    reason: ''
  });

  const [reviewData, setReviewData] = useState({
    status: 'approved',
    rejection_reason: ''
  });

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await api.get('/corrections', {
        params: { page, limit: 10, status: statusFilter }
      });
      setRequests(response.data);
      setPagination(response.pagination);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [page, statusFilter]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      // Need to combine date and time for clock_in and clock_out
      const { attendance_date, requested_clock_in, requested_clock_out, reason } = createData;
      
      const payload = {
        attendance_date,
        requested_clock_in: new Date(`${attendance_date}T${requested_clock_in}:00`).toISOString(),
        requested_clock_out: new Date(`${attendance_date}T${requested_clock_out}:00`).toISOString(),
        reason
      };

      await api.post('/corrections', payload);
      toast.success('Correction request submitted');
      setIsCreateModalOpen(false);
      setCreateData({ attendance_date: '', requested_clock_in: '', requested_clock_out: '', reason: '' });
      fetchRequests();
    } catch (error) {
      // Error toast handled by api
    } finally {
      setFormLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      await api.put(`/corrections/${selectedRequest.id}/review`, reviewData);
      toast.success(`Request ${reviewData.status}`);
      setIsReviewModalOpen(false);
      fetchRequests();
    } catch (error) {
      // Error toast handled
    } finally {
      setFormLoading(false);
    }
  };

  const isAdminOrHr = user?.role === 'admin' || user?.role === 'hr';

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Correction Requests</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {isAdminOrHr ? 'Review employee attendance corrections.' : 'Submit a request to correct your attendance.'}
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-3">
          <button 
            onClick={() => setIsCreateModalOpen(true)} 
            className="btn-primary flex items-center"
          >
            <Plus className="mr-2 h-4 w-4" /> New Request
          </button>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {/* Filters */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex flex-wrap gap-4 items-end">
          <div className="min-w-[150px]">
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
            <select
              className="input-field text-sm py-2"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                {isAdminOrHr && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Employee</th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Requested In</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Requested Out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                {isAdminOrHr && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={isAdminOrHr ? 6 : 5} className="px-6 py-12 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary-500 mx-auto" />
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={isAdminOrHr ? 6 : 5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No correction requests found.
                  </td>
                </tr>
              ) : (
                requests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {format(new Date(request.attendance_date), 'MMM dd, yyyy')}
                    </td>
                    {isAdminOrHr && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {request.user?.first_name} {request.user?.last_name}
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {format(new Date(request.requested_clock_in), 'hh:mm a')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {format(new Date(request.requested_clock_out), 'hh:mm a')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={request.status} />
                    </td>
                    {isAdminOrHr && (
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {request.status === 'pending' && (
                          <button
                            onClick={() => {
                              setSelectedRequest(request);
                              setReviewData({ status: 'approved', rejection_reason: '' });
                              setIsReviewModalOpen(true);
                            }}
                            className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 flex items-center justify-end w-full"
                          >
                            <Edit3 className="h-4 w-4 mr-1" /> Review
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Create Modal */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Submit Correction Request">
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
            <input required type="date" max={new Date().toISOString().split('T')[0]} className="input-field" value={createData.attendance_date} onChange={e => setCreateData({...createData, attendance_date: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Requested Clock In</label>
              <input required type="time" className="input-field" value={createData.requested_clock_in} onChange={e => setCreateData({...createData, requested_clock_in: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Requested Clock Out</label>
              <input required type="time" className="input-field" value={createData.requested_clock_out} onChange={e => setCreateData({...createData, requested_clock_out: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reason</label>
            <textarea required minLength="10" rows="3" className="input-field" placeholder="Explain why the correction is needed..." value={createData.reason} onChange={e => setCreateData({...createData, reason: e.target.value})} />
          </div>
          <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
            <button type="button" onClick={() => setIsCreateModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={formLoading} className="btn-primary flex items-center">
              {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Submit
            </button>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      {isAdminOrHr && (
        <Modal isOpen={isReviewModalOpen} onClose={() => setIsReviewModalOpen(false)} title="Review Correction">
          {selectedRequest && (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg mb-4 text-sm">
                <p><strong>Employee:</strong> {selectedRequest.user?.first_name} {selectedRequest.user?.last_name}</p>
                <p><strong>Date:</strong> {format(new Date(selectedRequest.attendance_date), 'MMM dd, yyyy')}</p>
                <p><strong>Req. Clock In:</strong> {format(new Date(selectedRequest.requested_clock_in), 'hh:mm a')}</p>
                <p><strong>Req. Clock Out:</strong> {format(new Date(selectedRequest.requested_clock_out), 'hh:mm a')}</p>
                <p className="mt-2 text-gray-600 dark:text-gray-400 italic">"{selectedRequest.reason}"</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Decision</label>
                <select className="input-field" value={reviewData.status} onChange={e => setReviewData({...reviewData, status: e.target.value})}>
                  <option value="approved">Approve</option>
                  <option value="rejected">Reject</option>
                </select>
              </div>

              {reviewData.status === 'rejected' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rejection Reason *</label>
                  <textarea required minLength="5" rows="2" className="input-field" value={reviewData.rejection_reason} onChange={e => setReviewData({...reviewData, rejection_reason: e.target.value})} />
                </div>
              )}
              
              <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                <button type="button" onClick={() => setIsReviewModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={formLoading} className="btn-primary flex items-center">
                  {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Confirm
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
};