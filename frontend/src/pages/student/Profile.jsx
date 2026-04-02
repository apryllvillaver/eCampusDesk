import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

function Profile() {
  const { user, updateUserLocally } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    course: user?.course || '',
    alternativeEmail: user?.alternativeEmail || '',
    phoneNumber: user?.phoneNumber || '',
    yearLevel: user?.yearLevel || '',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      setLoading(true);

      const { data } = await API.put('/auth/profile', formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      updateUserLocally(data);
      setMessage('Profile updated successfully.');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-6 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Student Account</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-800">
              Profile Settings
            </h1>
            <p className="mt-2 text-slate-600">
              View your account information and update editable details.
            </p>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="rounded-2xl bg-white/70 px-5 py-3 text-sm font-semibold text-slate-700 shadow-md border border-white/50 hover:bg-white transition"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[32px] bg-white/55 backdrop-blur-xl border border-white/40 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-7">
            <p className="text-sm font-medium text-slate-500">Account Overview</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              Your Student Information
            </h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-[22px] bg-white/60 border border-white/50 p-4 shadow-sm">
                <p className="text-sm text-slate-500">Student ID</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-800">
                  {user?.studentId || 'N/A'}
                </h3>
              </div>

              <div className="rounded-[22px] bg-white/60 border border-white/50 p-4 shadow-sm">
                <p className="text-sm text-slate-500">Primary Email</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-800 break-all">
                  {user?.email || 'N/A'}
                </h3>
              </div>

              <div className="rounded-[22px] bg-white/60 border border-white/50 p-4 shadow-sm">
                <p className="text-sm text-slate-500">Role</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-800 capitalize">
                  {user?.role || 'student'}
                </h3>
              </div>

              <div className="rounded-[22px] bg-gradient-to-br from-emerald-700 to-teal-600 p-5 text-white shadow-xl">
                <p className="text-sm text-emerald-100">Editable Information</p>
                <h3 className="mt-2 text-xl font-semibold">
                  Update contact and profile details
                </h3>
                <p className="mt-2 text-sm text-emerald-100">
                  Core identity details like Student ID and primary email remain fixed.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] bg-white/55 backdrop-blur-xl border border-white/40 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-8">
            <p className="text-sm font-medium text-slate-500">Edit Profile</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              Update Your Information
            </h2>

            {message && (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-emerald-700">
                {message}
              </div>
            )}

            {error && (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Course
                </label>
                <input
                  type="text"
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Alternative Email
                </label>
                <input
                  type="email"
                  name="alternativeEmail"
                  value={formData.alternativeEmail}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Year Level
                </label>
                <input
                  type="text"
                  name="yearLevel"
                  value={formData.yearLevel}
                  onChange={handleChange}
                  placeholder="e.g. 3rd Year"
                  className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 font-semibold text-white shadow-lg hover:scale-[1.01] transition"
              >
                {loading ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;