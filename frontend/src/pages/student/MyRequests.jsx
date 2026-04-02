import { useEffect, useMemo, useRef, useState } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import Swal from 'sweetalert2';
import StudentNavbar from '../../components/StudentNavbar';
import { showErrorToast, showSuccessToast, showInfoToast } from '../../utils/toast';

function MyRequests() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const previousStatusesRef = useRef({});

  const fetchRequests = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      const { data } = await API.get('/requests/my', {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      if (silent) {
        const previousStatuses = previousStatusesRef.current;

        data.forEach((req) => {
          const previousStatus = previousStatuses[req._id];
          if (previousStatus && previousStatus !== req.status) {
            showInfoToast(
              `${req.service?.name || 'Request'} updated: ${previousStatus} → ${req.status}`
            );
          }
        });
      }

      const newStatusMap = {};
      data.forEach((req) => {
        newStatusMap[req._id] = req.status;
      });
      previousStatusesRef.current = newStatusMap;

      setRequests(data);
    } catch (error) {
      if (!silent) {
        showErrorToast('Failed to load requests');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests(false);

    const interval = setInterval(() => {
      fetchRequests(true);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Delete this request?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      await API.delete(`/requests/${id}`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      showSuccessToast('Request deleted successfully');
      fetchRequests(true);
    } catch (error) {
      showErrorToast(error.response?.data?.message || 'Cannot delete request');
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
      case 'Rejected':
        return 'bg-red-100 text-red-700 border border-red-200';
      case 'Claimed':
        return 'bg-blue-100 text-blue-700 border border-blue-200';
      default:
        return 'bg-amber-100 text-amber-700 border border-amber-200';
    }
  };

  const filteredRequests = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    if (!term) return requests;

    return requests.filter((req) => {
      const serviceName = req.service?.name?.toLowerCase() || '';
      const office = req.service?.office?.toLowerCase() || '';
      const purpose = req.purpose?.toLowerCase() || '';
      const requestCode = req.requestCode?.toLowerCase() || '';
      const status = req.status?.toLowerCase() || '';

      return (
        serviceName.includes(term) ||
        office.includes(term) ||
        purpose.includes(term) ||
        requestCode.includes(term) ||
        status.includes(term)
      );
    });
  }, [requests, searchTerm]);

  const stats = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === 'Pending').length,
      approved: requests.filter((r) => r.status === 'Approved').length,
      claimed: requests.filter((r) => r.status === 'Claimed').length,
    };
  }, [requests]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-6 py-8">
      <div className="mx-auto max-w-6xl">
        <StudentNavbar
          title="My Requests"
          subtitle="Track your submitted campus service requests and monitor their status."
        />

        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-[28px] bg-white/60 backdrop-blur-md border border-white/50 p-5 shadow-md">
            <p className="text-sm text-slate-500">Total Requests</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-800">{stats.total}</h3>
          </div>

          <div className="rounded-[28px] bg-white/60 backdrop-blur-md border border-white/50 p-5 shadow-md">
            <p className="text-sm text-slate-500">Pending</p>
            <h3 className="mt-2 text-2xl font-bold text-amber-600">{stats.pending}</h3>
          </div>

          <div className="rounded-[28px] bg-white/60 backdrop-blur-md border border-white/50 p-5 shadow-md">
            <p className="text-sm text-slate-500">Approved</p>
            <h3 className="mt-2 text-2xl font-bold text-emerald-600">{stats.approved}</h3>
          </div>

          <div className="rounded-[28px] bg-white/60 backdrop-blur-md border border-white/50 p-5 shadow-md">
            <p className="text-sm text-slate-500">Claimed</p>
            <h3 className="mt-2 text-2xl font-bold text-blue-600">{stats.claimed}</h3>
          </div>
        </div>

        <div className="mb-6 rounded-[28px] bg-white/60 backdrop-blur-md border border-white/50 p-4 shadow-md">
          <input
            type="text"
            placeholder="Search by service, office, purpose, request code, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        <div className="rounded-[32px] bg-white/55 backdrop-blur-xl border border-white/40 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-6">
          {loading ? (
            <div className="py-10 text-center text-slate-500">Loading requests...</div>
          ) : filteredRequests.length === 0 ? (
            <div className="py-12 text-center">
              <h2 className="text-2xl font-semibold text-slate-800">
                {requests.length === 0 ? 'No requests yet' : 'No matching requests found'}
              </h2>
              <p className="mt-2 text-slate-600">
                {requests.length === 0
                  ? 'Start your first campus service request to see it here.'
                  : 'Try a different search keyword.'}
              </p>

              {requests.length === 0 && (
                <button
                  onClick={() => navigate('/create-request')}
                  className="mt-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 font-semibold text-white shadow-lg hover:scale-[1.01] transition"
                >
                  Create Your First Request
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-5">
              {filteredRequests.map((req) => (
                <div
                  key={req._id}
                  className="rounded-[28px] bg-white/60 backdrop-blur-md border border-white/50 p-6 shadow-md"
                >
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-500">
                        {req.service?.office || 'Office'}
                      </p>
                      <h3 className="mt-1 text-2xl font-bold text-slate-800">
                        {req.service?.name || 'Service'}
                      </h3>
                      <p className="mt-3 text-slate-600 leading-relaxed">
                        {req.purpose}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-3 text-sm">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600 border border-slate-200">
                          {req.requestCode}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 font-medium ${getStatusStyle(req.status)}`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <p className="mt-4 text-xs text-slate-400">
                        Created: {new Date(req.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-col items-center gap-3 lg:min-w-[220px]">
                      <p className="text-xs text-slate-500">Scan for verification</p>

                      <div className="rounded-2xl bg-white p-3 shadow border border-slate-100">
                        <QRCodeCanvas
                          value={`http://localhost:5173/verify/${req.requestCode}`}
                          size={120}
                        />
                      </div>

                      <p className="text-xs text-slate-400 break-all text-center">
                        http://localhost:5173/verify/{req.requestCode}
                      </p>

                      <button
                        onClick={() =>
                          window.open(`/verify/${req.requestCode}`, '_blank')
                        }
                        className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-emerald-700 border border-emerald-200 shadow-sm hover:bg-emerald-50 transition"
                      >
                        Open Verification Page
                      </button>

                      {req.status === 'Pending' && (
                        <button
                          onClick={() => handleDelete(req._id)}
                          className="w-full rounded-2xl bg-red-500 px-4 py-3 text-sm font-semibold text-white shadow hover:bg-red-600 transition"
                        >
                          Delete Request
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyRequests;