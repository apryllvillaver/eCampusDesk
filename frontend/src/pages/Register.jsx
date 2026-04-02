import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    studentId: '',
    course: '',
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

    const result = await register(formData);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-4 py-8">
      <div className="mx-auto grid min-h-[90vh] max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="hidden lg:block">
          <div className="rounded-[36px] bg-white/45 backdrop-blur-xl border border-white/40 shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-8">
            <p className="text-sm font-medium text-slate-500">Create your account</p>
            <h1 className="mt-3 text-5xl font-bold leading-tight text-slate-800">
              Join
              <span className="block bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                eCampus Desk
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-slate-600 leading-relaxed">
              Register to submit service requests, track transactions, and access
              digital university office services in one platform.
            </p>

            <div className="mt-8 space-y-4">
              <div className="rounded-[28px] bg-white/60 p-5 shadow-md border border-white/50">
                <p className="text-sm text-slate-500">Student convenience</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-800">
                  One account for all requests
                </h3>
              </div>

              <div className="rounded-[28px] bg-gradient-to-br from-emerald-700 to-teal-600 p-6 text-white shadow-xl">
                <p className="text-sm text-emerald-100">Secure and organized</p>
                <h2 className="mt-2 text-2xl font-semibold">
                  Built for modern campus transactions
                </h2>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-lg">
          <div className="rounded-[36px] bg-white/55 backdrop-blur-xl border border-white/40 shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-8 md:p-10">
            <div className="mb-6">
              <p className="text-sm font-medium text-slate-500">Student registration</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">Create Account</h2>
              <p className="mt-2 text-slate-600">
                Fill in your details to start using eCampus Desk.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-2xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />

              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />

              <input
                type="text"
                name="studentId"
                placeholder="Student ID"
                value={formData.studentId}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />

              <input
                type="text"
                name="course"
                placeholder="Course"
                value={formData.course}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.01] hover:from-emerald-600 hover:to-teal-700"
              >
                {loading ? 'Creating account...' : 'Register'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/" className="font-semibold text-slate-900 hover:underline">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;