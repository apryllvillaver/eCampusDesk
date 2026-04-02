import { useEffect, useState } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import AdminNavbar from '../../components/AdminNavbar';

function AdminArchive() {
  const { user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArchived = async () => {
      try {
        setLoading(true);

        const { data } = await API.get('/requests/archive/all', {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        setRequests(data);
      } catch (error) {
        console.error('Failed to fetch archived requests');
      } finally {
        setLoading(false);
      }
    };

    fetchArchived();
  }, [user]);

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
        <AdminNavbar
          current="archive"
          title="Archived Requests"
          subtitle="View completed or archived request records."
        />

        <div className="rounded-[32px] border border-white/40 bg-white/55 p-6 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
          {loading ? (
            <div className="py-10 text-center text-slate-500">Loading archived requests...</div>
          ) : requests.length === 0 ? (
            <div className="py-12 text-center">
              <h2 className="text-2xl font-semibold text-slate-800">No archived requests</h2>
              <p className="mt-2 text-slate-600">Archived records will appear here.</p>
            </div>
          ) : (
            <div className="grid gap-5">
              {requests.map((req) => (
                <div
                  key={req._id}
                  className="rounded-[28px] border border-white/50 bg-white/60 p-6 shadow-md backdrop-blur-md"
                >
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
                      <p className="text-sm text-slate-500">Archived Record</p>
                      <h3 className="mt-1 text-sm font-semibold text-slate-800">
                        {new Date(req.updatedAt).toLocaleString()}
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminArchive;