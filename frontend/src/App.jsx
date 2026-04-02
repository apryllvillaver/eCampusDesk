import { Routes, Route } from 'react-router-dom';

// Public Pages
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyRequest from './pages/VerifyRequest';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import CreateRequest from './pages/student/CreateRequest';
import MyRequests from './pages/student/MyRequests';
import Profile from './pages/student/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRequests from './pages/admin/AdminRequests';
import AdminArchive from './pages/admin/AdminArchive';
import AdminBackup from './pages/admin/AdminBackup';

// Route Guards
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify/:requestCode" element={<VerifyRequest />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/create-request"
        element={
          <ProtectedRoute>
            <CreateRequest />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-requests"
        element={
          <ProtectedRoute>
            <MyRequests />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/requests"
        element={
          <AdminRoute>
            <AdminRequests />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/archive"
        element={
          <AdminRoute>
            <AdminArchive />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/backup"
        element={
          <AdminRoute>
            <AdminBackup />
          </AdminRoute>
        }
      />
    </Routes>
  );
}

export default App;