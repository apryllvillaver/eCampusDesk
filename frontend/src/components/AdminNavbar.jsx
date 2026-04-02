import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function AdminNavbar({ title, subtitle }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const navClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive
        ? 'text-emerald-600'
        : 'text-slate-600 hover:text-emerald-500'
    }`;

  return (
    <div className="mb-6 rounded-[32px] border border-white/40 bg-white/55 px-6 py-5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Administrator Panel</p>
          <h1 className="mt-1 text-4xl font-bold tracking-tight text-slate-800">
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              {title}
            </span>
          </h1>
          {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <NavLink to="/admin/dashboard" className={navClass}>
            Dashboard
          </NavLink>

          <NavLink to="/admin/requests" className={navClass}>
            Requests
          </NavLink>

          <NavLink to="/admin/archive" className={navClass}>
            Archive
          </NavLink>

          <NavLink to="/admin/backup" className={navClass}>
            Backup
          </NavLink>

          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-red-500"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminNavbar;