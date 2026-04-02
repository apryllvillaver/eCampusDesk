import { useEffect, useState } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

function CreateRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({
    service: '',
    purpose: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const { data } = await API.get('/services', {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });
        setServices(data);
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: 'Failed to load services',
          text: 'Please try again.',
          confirmButtonColor: '#059669',
        });
      }
    };

    fetchServices();
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.service || !formData.purpose) {
      await Swal.fire({
        icon: 'warning',
        title: 'Incomplete form',
        text: 'Please fill in all fields.',
        confirmButtonColor: '#059669',
      });
      return;
    }

    try {
      setLoading(true);

      await API.post('/requests', formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      await Swal.fire({
        icon: 'success',
        title: 'Request submitted',
        text: 'Your request has been submitted successfully.',
        confirmButtonColor: '#059669',
      });

      navigate('/my-requests');
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Submission failed',
        text: error.response?.data?.message || 'Failed to submit request',
        confirmButtonColor: '#059669',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fdf2e9,_#f8fafc_35%,_#e2e8f0_100%)] px-6 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Student Services</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-800">
              Create Request
            </h1>
            <p className="mt-2 text-slate-600">
              Submit a new campus service request quickly and securely.
            </p>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="rounded-2xl bg-white/70 px-5 py-3 text-sm font-semibold text-slate-700 shadow-md border border-white/50 hover:bg-white transition"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[32px] bg-white/55 backdrop-blur-xl border border-white/40 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-8">
            <p className="text-sm font-medium text-slate-500">Request Form</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              Fill in your request details
            </h2>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Select Service
                </label>
                <select
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                >
                  <option value="">Choose a service</option>
                  {services.map((service) => (
                    <option key={service._id} value={service._id}>
                      {service.name} ({service.office})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Purpose
                </label>
                <textarea
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Enter the reason or purpose of your request"
                  className="w-full rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-slate-700 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.01] hover:from-emerald-600 hover:to-teal-700"
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>

          <div className="rounded-[32px] bg-gradient-to-br from-amber-300 via-orange-300 to-amber-500 p-[1px] shadow-[0_10px_35px_rgba(251,146,60,0.35)]">
            <div className="h-full rounded-[31px] bg-white/55 backdrop-blur-xl border border-white/40 p-7">
              <p className="text-sm font-medium text-slate-500">Request Guide</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-800">
                Before you submit
              </h2>

              <div className="mt-6 space-y-4">
                <div className="rounded-[24px] bg-white/60 p-4 border border-white/50 shadow-sm">
                  <p className="text-sm font-semibold text-slate-700">1. Choose the correct service</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Select the office service that matches your transaction.
                  </p>
                </div>

                <div className="rounded-[24px] bg-white/60 p-4 border border-white/50 shadow-sm">
                  <p className="text-sm font-semibold text-slate-700">2. State your purpose clearly</p>
                  <p className="mt-1 text-sm text-slate-600">
                    A clear purpose helps the office process your request faster.
                  </p>
                </div>

                <div className="rounded-[24px] bg-gradient-to-br from-emerald-700 to-teal-600 p-5 text-white shadow-xl">
                  <p className="text-sm text-emerald-100">eCampus Desk</p>
                  <h3 className="mt-2 text-xl font-semibold">
                    Faster, organized student transactions
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigate('/my-requests')}
                    className="mt-5 rounded-2xl bg-white px-4 py-3 font-medium text-emerald-700 shadow hover:scale-[1.02] transition"
                  >
                    View My Requests
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>    
    </div>
  );
}

export default CreateRequest;