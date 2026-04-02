import { useState } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import AdminNavbar from '../../components/AdminNavbar';
import Swal from 'sweetalert2';

function AdminBackup() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleDownloadBackup = async () => {
    const result = await Swal.fire({
      title: 'Download system backup?',
      text: 'This will generate a JSON backup file.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#059669',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, download',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      setLoading(true);

      const response = await API.get('/backup/download', {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;

      const contentDisposition = response.headers['content-disposition'];
      let filename = 'ecampusdesk-backup.json';

      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match) {
          filename = match[1];
        }
      }

      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      await Swal.fire({
        icon: 'success',
        title: 'Backup downloaded',
        text: 'Your JSON backup file has been downloaded successfully.',
        confirmButtonColor: '#059669',
      });
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Download failed',
        text: 'Failed to download backup.',
        confirmButtonColor: '#059669',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-6 py-6">
      <div className="mx-auto max-w-7xl">
        <AdminNavbar
          title="Backup Data"
          subtitle="Download a JSON backup copy of the current system records."
        />

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[32px] border border-white/40 bg-white/55 p-7 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
            <p className="text-sm font-medium text-slate-500">Backup Overview</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              Export System Data
            </h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              Download a JSON backup file containing the main records of the
              eCampus Desk system, including users, services, and requests.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                <p className="text-sm text-slate-500">Users</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-800">
                  Included
                </h3>
              </div>

              <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                <p className="text-sm text-slate-500">Services</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-800">
                  Included
                </h3>
              </div>

              <div className="rounded-[22px] border border-white/50 bg-white/70 p-4 shadow-sm">
                <p className="text-sm text-slate-500">Requests</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-800">
                  Included
                </h3>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] bg-gradient-to-br from-amber-300 via-orange-300 to-amber-500 p-[1px] shadow-[0_10px_35px_rgba(251,146,60,0.35)]">
            <div className="h-full rounded-[31px] border border-white/40 bg-white/55 p-7 backdrop-blur-xl">
              <p className="text-sm font-medium text-slate-500">Admin Action</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                Download Backup
              </h2>
              <p className="mt-3 text-slate-600">
                Generate and save a downloadable JSON file for safekeeping or restore preparation.
              </p>

              <div className="mt-8 rounded-[28px] bg-gradient-to-br from-emerald-700 to-teal-600 p-6 text-white shadow-xl">
                <p className="text-sm text-emerald-100">eCampus Desk</p>
                <h3 className="mt-2 text-3xl font-semibold">System Backup</h3>

                <button
                  onClick={handleDownloadBackup}
                  disabled={loading}
                  className="mt-6 w-full rounded-2xl bg-white px-5 py-3 font-semibold text-emerald-700 shadow transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? 'Preparing Backup...' : 'Download JSON Backup'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminBackup;