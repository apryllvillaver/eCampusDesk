import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import AdminNavbar from '../../components/AdminNavbar';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);

        const [requestsRes, servicesRes] = await Promise.all([
          API.get('/requests', {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }),
          API.get('/services', {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }),
        ]);

        setRequests(requestsRes.data);
        setServices(servicesRes.data);
      } catch (error) {
        console.error('Failed to load admin dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchAdminData();
    }
  }, [user]);

  const stats = useMemo(() => {
    return {
      totalRequests: requests.length,
      pending: requests.filter((r) => r.status === 'Pending').length,
      approved: requests.filter((r) => r.status === 'Approved').length,
      rejected: requests.filter((r) => r.status === 'Rejected').length,
      claimed: requests.filter((r) => r.status === 'Claimed').length,
      totalServices: services.length,
    };
  }, [requests, services]);

  const statusChartData = [
    { name: 'Pending', value: stats.pending },
    { name: 'Approved', value: stats.approved },
    { name: 'Rejected', value: stats.rejected },
    { name: 'Claimed', value: stats.claimed },
  ];

  const pendingPerServiceData = useMemo(() => {
    const pendingRequests = requests.filter((req) => req.status === 'Pending');

    const grouped = pendingRequests.reduce((acc, req) => {
      const serviceName = req.service?.name || 'Unknown Service';
      acc[serviceName] = (acc[serviceName] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value,
    }));
  }, [requests]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-6 py-6">
      <div className="mx-auto max-w-7xl">
        <AdminNavbar
          current="dashboard"
          title="eCampus Desk Admin"
          subtitle="Monitor request activity, manage student transactions, and review system data."
        />

        {loading ? (
          <div className="rounded-[32px] border border-white/40 bg-white/55 p-10 text-center text-slate-500 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
            Loading admin dashboard...
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
              <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
                <p className="text-sm text-slate-500">Total Requests</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-800">{stats.totalRequests}</h3>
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

              <div className="rounded-[24px] border border-white/40 bg-white/55 p-5 shadow-md backdrop-blur-xl">
                <p className="text-sm text-slate-500">Services</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-800">{stats.totalServices}</h3>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[32px] border border-white/40 bg-white/55 p-7 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
                <p className="text-sm font-medium text-slate-500">Request Analytics</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                  Request Status Overview
                </h2>

                <div className="mt-6 h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-[32px] bg-gradient-to-br from-amber-300 via-orange-300 to-amber-500 p-[1px] shadow-[0_10px_35px_rgba(251,146,60,0.35)]">
                <div className="h-full rounded-[31px] border border-white/40 bg-white/55 p-7 backdrop-blur-xl">
                  <p className="text-sm font-medium text-slate-500">Quick Actions</p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    Admin Controls
                  </h2>
                  <p className="mt-3 text-slate-600">
                    Manage request records and review archived transactions.
                  </p>

                  <div className="mt-8 rounded-[28px] bg-gradient-to-br from-emerald-700 to-teal-600 p-6 text-white shadow-xl">
                    <p className="text-sm text-emerald-100">eCampus Desk</p>
                    <h3 className="mt-2 text-3xl font-semibold">Administrative Tools</h3>

                    <div className="mt-6 flex flex-col gap-3">
                      <button
                        onClick={() => navigate('/admin/requests')}
                        className="rounded-2xl bg-white px-5 py-3 font-semibold text-emerald-700 shadow transition hover:scale-[1.02]"
                      >
                        Manage Requests
                      </button>

                      <button
                        onClick={() => navigate('/admin/archive')}
                        className="rounded-2xl border border-white/40 bg-white/10 px-5 py-3 font-semibold text-white transition hover:bg-white/20"
                      >
                        View Archive
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="rounded-[32px] border border-white/40 bg-white/55 p-7 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
                <p className="text-sm font-medium text-slate-500">Live Workload</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                  Pending Requests per Service
                </h2>

                <div className="mt-6 h-[320px]">
                  {pendingPerServiceData.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-slate-500">
                      No pending requests available.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={pendingPerServiceData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="value" radius={[10, 10, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="rounded-[32px] border border-white/40 bg-white/55 p-7 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
                <p className="text-sm font-medium text-slate-500">Summary</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                  Current Service Demand
                </h2>

                <div className="mt-5 space-y-3">
                  {pendingPerServiceData.length === 0 ? (
                    <div className="rounded-[24px] border border-white/50 bg-white/60 p-5 shadow-sm">
                      <p className="text-slate-600">There are currently no pending requests.</p>
                    </div>
                  ) : (
                    pendingPerServiceData.map((item, index) => (
                      <div
                        key={index}
                        className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm"
                      >
                        <p className="text-sm text-slate-500">Service</p>
                        <div className="mt-1 flex items-center justify-between gap-4">
                          <h3 className="text-lg font-semibold text-slate-800">{item.name}</h3>
                          <span className="rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-sm font-medium text-amber-700">
                            {item.value} Pending
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;