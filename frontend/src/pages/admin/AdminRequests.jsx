import { useEffect, useMemo, useRef, useState } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import AdminNavbar from '../../components/AdminNavbar';
import Swal from 'sweetalert2';
import { showErrorToast, showSuccessToast, showInfoToast } from '../../utils/toast';

function AdminRequests() {
  const { user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const previousStatusesRef = useRef({});

  const fetchRequests = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      const { data } = await API.get('/requests', {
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
              `${req.student?.name || 'Request'}: ${previousStatus} → ${req.status}`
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

  const updateStatus = async (id, status) => {
    const actionLabel =
      status === 'Approved'
        ? 'approve'
        : status === 'Rejected'
        ? 'reject'
        : 'mark as claimed';

    const result = await Swal.fire({
      title: `Are you sure you want to ${actionLabel} this request?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#059669',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, continue',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      await API.patch(
        `/requests/${id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      showSuccessToast(`Request ${actionLabel}d successfully`);
      fetchRequests(true);
    } catch (error) {
      showErrorToast(error.response?.data?.message || 'Failed to update status');
    }
  };

  const archiveRequest = async (id) => {
    const result = await Swal.fire({
      title: 'Archive this request?',
      text: 'It will be moved to the archive page.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#0f172a',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, archive it',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      await API.patch(
        `/requests/${id}/archive`,
        {},
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      showSuccessToast('Request archived successfully');
      fetchRequests(true);
    } catch (error) {
      showErrorToast(error.response?.data?.message || 'Failed to archive request');
    }
  };

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      const term = search.toLowerCase().trim();

      const matchesSearch =
        req.requestCode?.toLowerCase().includes(term) ||
        req.student?.name?.toLowerCase().includes(term) ||
        req.student?.studentId?.toLowerCase().includes(term) ||
        req.service?.name?.toLowerCase().includes(term) ||
        req.service?.office?.toLowerCase().includes(term) ||
        req.status?.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === 'All' || req.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === 'Pending').length,
      approved: requests.filter((r) => r.status === 'Approved').length,
      rejected: requests.filter((r) => r.status === 'Rejected').length,
      claimed: requests.filter((r) => r.status === 'Claimed').length,
    };
  }, [requests]);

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

  const renderActionButtons = (req) => {
    if (req.status === 'Pending') {
      return (
        <>
          <button
            onClick={() => updateStatus(req._id, 'Approved')}
            className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow transition hover:scale-[1.02]"
          >
            Approve
          </button>

          <button
            onClick={() => updateStatus(req._id, 'Rejected')}
            className="rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white shadow transition hover:scale-[1.02]"
          >
            Reject
          </button>
        </>
      );
    }

    if (req.status === 'Approved') {
      return (
        <button
          onClick={() => updateStatus(req._id, 'Claimed')}
          className="rounded-xl bg-blue-500 px-4 py-3 text-sm font-semibold text-white shadow transition hover:scale-[1.02]"
        >
          Mark as Claimed
        </button>
      );
    }

    return (
      <button
        onClick={() => archiveRequest(req._id)}
        className="rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white shadow transition hover:scale-[1.02]"
      >
        Archive
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-6 py-6">
      <div className="mx-auto max-w-7xl">
        <AdminNavbar
          title="Manage Requests"
          subtitle="Search, review, and update all student request records in one place."
        />

        <div className="mb-6 grid gap-4 md:grid-cols-5">
          <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
            <p className="text-sm text-slate-500">Total Requests</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-800">{stats.total}</h3>
          </div>

          <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
            <p className="text-sm text-slate-500">Pending</p>
            <h3 className="mt-2 text-2xl font-bold text-amber-600">{stats.pending}</h3>
          </div>

          <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
            <p className="text-sm text-slate-500">Approved</p>
            <h3 className="mt-2 text-2xl font-bold text-emerald-600">{stats.approved}</h3>
          </div>

          <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
            <p className="text-sm text-slate-500">Rejected</p>
            <h3 className="mt-2 text-2xl font-bold text-red-600">{stats.rejected}</h3>
          </div>

          <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
            <p className="text-sm text-slate-500">Claimed</p>
            <h3 className="mt-2 text-2xl font-bold text-blue-600">{stats.claimed}</h3>
          </div>
        </div>

        <div className="mb-6 rounded-[28px] border border-white/40 bg-white/55 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
          <div className="flex flex-col gap-4 lg:flex-row">
            <input
              type="text"
              placeholder="Search by code, student, student ID, service, office, or status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Claimed">Claimed</option>
            </select>
          </div>
        </div>

        <div className="rounded-[32px] border border-white/40 bg-white/55 p-6 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
          {loading ? (
            <div className="py-10 text-center text-slate-500">Loading requests...</div>
          ) : filteredRequests.length === 0 ? (
            <div className="py-12 text-center">
              <h2 className="text-2xl font-semibold text-slate-800">No requests found</h2>
              <p className="mt-2 text-slate-600">
                Try a different search keyword or status filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-5">
              {filteredRequests.map((req) => (
                <div
                  key={req._id}
                  className="rounded-[28px] border border-white/50 bg-white/60 p-6 shadow-md backdrop-blur-md"
                >
                  <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-sm text-slate-600">
                          {req.requestCode}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusStyle(
                            req.status
                          )}`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                          <p className="text-sm text-slate-500">Student</p>
                          <h3 className="mt-1 text-lg font-semibold text-slate-800">
                            {req.student?.name || 'N/A'}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
                            {req.student?.studentId || 'No Student ID'}
                          </p>
                        </div>

                        <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                          <p className="text-sm text-slate-500">Service</p>
                          <h3 className="mt-1 text-lg font-semibold text-slate-800">
                            {req.service?.name || 'N/A'}
                          </h3>
                        </div>

                        <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                          <p className="text-sm text-slate-500">Office</p>
                          <h3 className="mt-1 text-lg font-semibold text-slate-800">
                            {req.service?.office || 'N/A'}
                          </h3>
                        </div>

                        <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                          <p className="text-sm text-slate-500">Created</p>
                          <h3 className="mt-1 text-sm font-semibold text-slate-800">
                            {new Date(req.createdAt).toLocaleString()}
                          </h3>
                        </div>
                      </div>

                      {req.purpose && (
                        <div className="mt-4 rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                          <p className="text-sm text-slate-500">Purpose</p>
                          <p className="mt-2 text-slate-700">{req.purpose}</p>
                        </div>
                      )}
                    </div>

                    <div className="xl:min-w-[250px]">
                      <div className="rounded-[24px] bg-gradient-to-br from-emerald-700 to-teal-600 p-5 text-white shadow-xl">
                        <p className="text-sm text-emerald-100">Actions</p>
                        <h3 className="mt-2 text-2xl font-semibold">Update Status</h3>
                        <p className="mt-2 text-sm text-emerald-100">
                          Change the current status of this request.
                        </p>

                        <div className="mt-5 grid gap-3">
                          {renderActionButtons(req)}
                        </div>
                      </div>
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

export default AdminRequests;