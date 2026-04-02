import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [requests, setRequests] = useState([]);
  const [showAbout, setShowAbout] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [servicesRes, requestsRes] = await Promise.all([
          API.get('/services', {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }),
          API.get('/requests/my', {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }),
        ]);

        setServices(servicesRes.data);
        setRequests(requestsRes.data);
      } catch (error) {
        console.error('Failed to load dashboard data');
      }
    };

    if (user?.token) {
      fetchDashboardData();
    }
  }, [user]);

  const latestRequest = useMemo(() => {
    if (!requests.length) return null;
    return requests[0];
  }, [requests]);

  const stats = useMemo(() => {
    return {
      totalRequests: requests.length,
      pending: requests.filter((r) => r.status === 'Pending').length,
      approved: requests.filter((r) => r.status === 'Approved').length,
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

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-6 py-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 rounded-[32px] bg-white/55 border border-white/40 px-6 py-5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Digital Student Services Platform
              </p>
              <h1 className="mt-1 text-4xl font-bold tracking-tight text-slate-800">
                <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                  eCampus Desk
                </span>
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="rounded-2xl border border-white/50 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-white"
              >
                Dashboard
              </button>

              <button
                onClick={() => navigate('/profile')}
                className="rounded-2xl border border-white/50 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-white"
              >
                Profile
              </button>

              <button
                onClick={() => setShowAbout(true)}
                className="rounded-2xl border border-white/50 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-white"
              >
                About
              </button>

              <button
                onClick={logout}
                className="rounded-2xl bg-gradient-to-r from-slate-700 to-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.01]"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
          <div className="rounded-[32px] bg-white/55 border border-white/40 p-8 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
            <p className="mb-2 text-sm font-medium text-slate-500">
              Student Dashboard
            </p>

            <h2 className="text-4xl font-bold tracking-tight text-slate-800">
              Welcome back,
              <span className="block bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent uppercase">
                {user?.name || 'Student'}
              </span>
            </h2>

            <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
              Manage your service requests, monitor transaction progress, and access
              your campus services in one organized dashboard.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-[26px] border border-white/50 bg-white/60 p-5 shadow-md backdrop-blur-md">
                <p className="text-sm text-slate-500">Student ID</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-800">
                  {user?.studentId || 'N/A'}
                </h3>
              </div>

              <div className="rounded-[26px] border border-white/50 bg-white/60 p-5 shadow-md backdrop-blur-md">
                <p className="text-sm text-slate-500">Course</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-800">
                  {user?.course || 'N/A'}
                </h3>
              </div>

              <div className="rounded-[26px] border border-white/50 bg-white/60 p-5 shadow-md backdrop-blur-md">
                <p className="text-sm text-slate-500">Total Requests</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-800">
                  {stats.totalRequests}
                </h3>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] bg-gradient-to-br from-amber-300 via-orange-300 to-amber-500 p-[1px] shadow-[0_10px_35px_rgba(251,146,60,0.35)]">
            <div className="h-full rounded-[31px] border border-white/40 bg-white/55 p-7 backdrop-blur-xl">
              <p className="text-sm font-medium text-slate-500">Quick Access</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                Start a New Request
              </h2>
              <p className="mt-3 text-slate-600">
                Submit a campus service request and monitor its status in real time.
              </p>

              <div className="mt-8 rounded-[28px] bg-gradient-to-br from-emerald-700 to-teal-600 p-6 text-white shadow-xl">
                <p className="text-sm text-emerald-100">eCampus Desk</p>
                <h3 className="mt-2 text-3xl font-semibold">
                  Digital Student Services
                </h3>

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    onClick={() => navigate('/create-request')}
                    className="rounded-2xl bg-white px-5 py-3 font-semibold text-emerald-700 shadow transition hover:scale-[1.02]"
                  >
                    Create Request
                  </button>

                  <button
                    onClick={() => navigate('/my-requests')}
                    className="rounded-2xl border border-white/40 bg-white/10 px-5 py-3 font-semibold text-white transition hover:bg-white/20"
                  >
                    View My Requests
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[32px] bg-white/55 border border-white/40 p-7 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
            <p className="text-sm font-medium text-slate-500">Latest Request</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              Your Most Recent Transaction
            </h2>

            {!latestRequest ? (
              <div className="mt-5 rounded-[24px] border border-white/50 bg-white/60 p-5 shadow-sm">
                <p className="text-slate-600">
                  You have not submitted any requests yet.
                </p>
                <button
                  onClick={() => navigate('/create-request')}
                  className="mt-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.01]"
                >
                  Create Your First Request
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-[24px] border border-white/50 bg-white/60 p-5 shadow-sm">
                <p className="text-sm text-slate-500">
                  {latestRequest.service?.office || 'Office'}
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-800">
                  {latestRequest.service?.name || 'Service'}
                </h3>
                <p className="mt-3 text-slate-600">{latestRequest.purpose}</p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-sm text-slate-600">
                    {latestRequest.requestCode}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusStyle(
                      latestRequest.status
                    )}`}
                  >
                    {latestRequest.status}
                  </span>
                </div>

                <button
                  onClick={() => navigate('/my-requests')}
                  className="mt-5 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                  View All Requests
                </button>
              </div>
            )}
          </div>

          <div className="rounded-[32px] bg-white/55 border border-white/40 p-7 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
            <p className="text-sm font-medium text-slate-500">Available Services</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              Services You Can Request
            </h2>

            <div className="mt-5 space-y-3">
              {services.length === 0 ? (
                <div className="rounded-[24px] border border-white/50 bg-white/60 p-5 shadow-sm">
                  <p className="text-slate-600">No services available yet.</p>
                </div>
              ) : (
                services.slice(0, 4).map((service) => (
                  <div
                    key={service._id}
                    className="rounded-[22px] border border-white/50 bg-white/60 p-4 shadow-sm"
                  >
                    <p className="text-sm text-slate-500">{service.office}</p>
                    <h3 className="mt-1 text-lg font-semibold text-slate-800">
                      {service.name}
                    </h3>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => navigate('/create-request')}
              className="mt-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.01]"
            >
              Request a Service
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
            <p className="text-sm text-slate-500">Pending Requests</p>
            <h3 className="mt-2 text-2xl font-bold text-amber-600">
              {stats.pending}
            </h3>
          </div>

          <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
            <p className="text-sm text-slate-500">Approved Requests</p>
            <h3 className="mt-2 text-2xl font-bold text-emerald-600">
              {stats.approved}
            </h3>
          </div>

          <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
            <p className="text-sm text-slate-500">Claimed Requests</p>
            <h3 className="mt-2 text-2xl font-bold text-blue-600">
              {stats.claimed}
            </h3>
          </div>
        </div>
      </div>

      {showAbout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-2xl rounded-[32px] border border-white/50 bg-white/80 p-8 shadow-2xl backdrop-blur-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">About</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  eCampus Desk
                </h2>
              </div>

              <button
                onClick={() => setShowAbout(false)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>

            <p className="mt-5 leading-relaxed text-slate-600">
              eCampus Desk is a student service request, tracking, and QR claiming
              system designed to help students manage campus-related transactions
              more efficiently. It allows students to submit requests, monitor
              status updates, and verify requests through QR-based access.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                <h3 className="font-semibold text-slate-800">Request Services</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Submit campus service transactions digitally.
                </p>
              </div>

              <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                <h3 className="font-semibold text-slate-800">Track Progress</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Monitor request updates and transaction status.
                </p>
              </div>

              <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                <h3 className="font-semibold text-slate-800">QR Verification</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Verify request details quickly using generated QR codes.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;