import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function StudentNavbar({ title, subtitle, onAbout }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const navClass = ({ isActive }) =>
    `text-sm font-semibold whitespace-nowrap transition-colors ${
      isActive
        ? 'text-emerald-600'
        : 'text-slate-600 hover:text-emerald-500'
    }`;

  return (
    <div className="mb-6 rounded-[32px] border border-white/40 bg-white/55 px-6 py-5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-500">Student Portal</p>
          <h1 className="mt-1 text-4xl font-bold tracking-tight text-slate-800">
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              {title}
            </span>
          </h1>
          {subtitle && (
            <p className="mt-2 max-w-2xl text-slate-600">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-x-8 gap-y-3 xl:justify-end">
          <NavLink to="/dashboard" className={navClass}>
            Dashboard
          </NavLink>

          <NavLink to="/my-requests" className={navClass}>
            My Requests
          </NavLink>

          <NavLink to="/create-request" className={navClass}>
            Create Request
          </NavLink>

          <NavLink to="/profile" className={navClass}>
            Profile
          </NavLink>

          {onAbout && (
            <button
              onClick={onAbout}
              className="text-sm font-semibold whitespace-nowrap text-slate-600 transition-colors hover:text-emerald-500"
            >
              About
            </button>
          )}

          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="text-sm font-semibold whitespace-nowrap text-slate-600 transition-colors hover:text-red-500"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentNavbar;