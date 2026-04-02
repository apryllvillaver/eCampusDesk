import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await login(formData);

  

    if (result.success) {
        const storedUser = JSON.parse(localStorage.getItem('user'));

        if (storedUser?.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/dashboard');
        }
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-4 py-8">
      <div className="mx-auto grid min-h-[90vh] max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="hidden lg:block">
          <div className="rounded-[36px] bg-white/45 backdrop-blur-xl border border-white/40 shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-8">
            <p className="text-sm font-medium text-slate-500">eCampus Desk</p>
            <h1 className="mt-3 text-5xl font-bold leading-tight text-slate-800">
              Student Service Request,
              <span className="block bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                Tracking & QR Claiming
              </span>
              System
            </h1>
            <p className="mt-5 max-w-xl text-slate-600 leading-relaxed">
              A modern campus platform for managing digital student transactions,
              tracking requests, and simplifying university office services.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[28px] bg-white/60 p-5 shadow-md border border-white/50">
                <p className="text-sm text-slate-500">Fast Access</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-800">
                  Login securely
                </h3>
              </div>

              <div className="rounded-[28px] bg-gradient-to-br from-amber-300 via-orange-300 to-amber-500 p-[1px] shadow-lg">
                <div className="rounded-[27px] bg-white/60 p-5 backdrop-blur-md">
                  <p className="text-sm text-slate-500">Smart System</p>
                  <h3 className="mt-2 text-lg font-semibold text-slate-800">
                    Premium student UX
                  </h3>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-[30px] bg-gradient-to-br from-emerald-700 to-teal-600 p-6 text-white shadow-xl">
              <p className="text-sm text-emerald-100">Digitalized campus process</p>
              <h2 className="mt-2 text-2xl font-semibold">
                Organized, searchable, and efficient
              </h2>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="rounded-[36px] bg-white/55 backdrop-blur-xl border border-white/40 shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-8 md:p-10">
            <div className="mb-6">
              <p className="text-sm font-medium text-slate-500">Welcome back</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">Login to your account</h2>
              <p className="mt-2 text-slate-600">
                Access your dashboard and manage your requests.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-2xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter your email"
                  className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.01] hover:from-emerald-600 hover:to-teal-700"
              >
                {loading ? 'Signing in...' : 'Login'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-slate-900 hover:underline">
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;