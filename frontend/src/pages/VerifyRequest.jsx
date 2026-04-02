import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';

function VerifyRequest() {
  const { requestCode } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRequest = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(`/requests/verify/${requestCode}`);
        setRequest(data);
      } catch (error) {
        setError(error.response?.data?.message || 'Request not found');
      } finally {
        setLoading(false);
      }
    };

    fetchRequest();
  }, [requestCode]);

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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-6 py-8">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-[32px] bg-white/55 backdrop-blur-xl border border-white/40 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-8">
          <p className="text-sm font-medium text-slate-500">QR Verification</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-800">
            Request Verification
          </h1>
          <p className="mt-2 text-slate-600">
            Verify the student request information using the QR code.
          </p>

          {loading ? (
            <div className="mt-8 text-center text-slate-500">Loading request...</div>
          ) : error ? (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50/80 px-4 py-4 text-red-700">
              {error}
            </div>
          ) : (
            <div className="mt-8 space-y-5">
              <div className="rounded-[24px] bg-white/60 border border-white/50 p-5 shadow-sm">
                <p className="text-sm text-slate-500">Request Code</p>
                <h2 className="mt-1 text-xl font-bold text-slate-800">
                  {request.requestCode}
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[24px] bg-white/60 border border-white/50 p-5 shadow-sm">
                  <p className="text-sm text-slate-500">Student Name</p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-800">
                    {request.student?.name}
                  </h3>
                </div>

                <div className="rounded-[24px] bg-white/60 border border-white/50 p-5 shadow-sm">
                  <p className="text-sm text-slate-500">Student ID</p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-800">
                    {request.student?.studentId || 'N/A'}
                  </h3>
                </div>

                <div className="rounded-[24px] bg-white/60 border border-white/50 p-5 shadow-sm">
                  <p className="text-sm text-slate-500">Service</p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-800">
                    {request.service?.name}
                  </h3>
                </div>

                <div className="rounded-[24px] bg-white/60 border border-white/50 p-5 shadow-sm">
                  <p className="text-sm text-slate-500">Office</p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-800">
                    {request.service?.office}
                  </h3>
                </div>
              </div>

              <div className="rounded-[24px] bg-white/60 border border-white/50 p-5 shadow-sm">
                <p className="text-sm text-slate-500">Purpose</p>
                <p className="mt-2 text-slate-700">{request.purpose}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-slate-500">Status:</span>
                <span
                  className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusStyle(
                    request.status
                  )}`}
                >
                  {request.status}
                </span>
              </div>

              <div className="pt-4">
                <Link
                  to="/"
                  className="inline-flex rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 font-semibold text-white shadow-lg hover:scale-[1.01] transition"
                >
                  Back to Login
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VerifyRequest;