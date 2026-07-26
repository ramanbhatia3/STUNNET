import { useEffect, useState } from 'react';
import { ShieldAlert, Check, X, UserPlus, KeyRound, Clock, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import Loader from '../components/Loader';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'create' | 'password'
  const [requests, setRequests] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  // --- MANUAL CREATE STUDENT STATE ---
  const [newRollNo, setNewRollNo] = useState('');
  const [newName, setNewName] = useState('');
  const [newCourse, setNewCourse] = useState('B.Tech');
  const [newBranch, setNewBranch] = useState('CSE');
  const [newPassword, setNewPassword] = useState('stunnet123');

  // --- MANUAL PASSWORD RESET STATE ---
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [overridePassword, setOverridePassword] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch pending requests and all students simultaneously
      const [reqRes, stuRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/api/hub/admin/requests`, { headers }),
        axios.get(`${import.meta.env.VITE_API_URL}/api/users`, { headers })
      ]);

      setRequests(reqRes.data);
      setStudents(stuRes.data);
      if (stuRes.data.length > 0) {
        setSelectedStudentId(stuRes.data[0]._id);
      }
    } catch (error) {
      console.error("Admin data fetch error:", error);
      showAlert('error', 'Failed to load administrative data.');
    } finally {
      setIsLoading(false);
    }
  };

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert({ type: '', message: '' }), 5000);
  };

  // --- PROCESS REQUEST (APPROVE/REJECT) ---
  const handleProcessRequest = async (id, action) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/hub/admin/requests/${id}`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      showAlert('success', data.message);
      // Remove processed request from local state
      setRequests(requests.filter(req => req._id !== id));
      // Refresh student list in case a new account was approved
      if (action === 'approve') {
        const stuRes = await axios.get(`${import.meta.env.VITE_API_URL}/api/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStudents(stuRes.data);
      }
    } catch (error) {
      showAlert('error', error.response?.data?.message || `Failed to ${action} request.`);
    }
  };

  // --- DIRECT CREATE STUDENT ---
  const handleDirectCreate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/hub/admin/users`,
        {
          rollNo: newRollNo.trim(),
          name: newName.trim(),
          password: newPassword,
          course: newCourse,
          branch: newBranch
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      showAlert('success', data.message || 'Student created successfully!');
      setNewRollNo('');
      setNewName('');
      setNewPassword('stunnet123');
      
      // Refresh student list
      setStudents([...students, data.user]);
    } catch (error) {
      showAlert('error', error.response?.data?.message || 'Failed to create student account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- DIRECT PASSWORD RESET ---
  const handleDirectPasswordReset = async (e) => {
    e.preventDefault();
    if (!overridePassword.trim()) return alert("Please enter a new password.");
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/hub/admin/users/${selectedStudentId}/password`,
        { newPassword: overridePassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      showAlert('success', data.message || 'Password updated successfully!');
      setOverridePassword('');
    } catch (error) {
      showAlert('error', error.response?.data?.message || 'Failed to update password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <Loader text="Loading Admin Command Center..." />;

  return (
    <div className="w-full space-y-6">
      
      {/* Clean Header Section */}
      <div className="border-b border-gray-200/60 dark:border-white/10 pb-5">
        <h1 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2.5 mb-1">
          <ShieldAlert className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" /> 
          <span>Admin Command Center</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium max-w-xl leading-relaxed">
          Audit pending student onboarding requests, perform manual profile registrations, and override institutional credentials.
        </p>
      </div>

      {/* Global Alert Notification */}
      {alert.message && (
        <div className={`p-4 rounded-2xl text-xs font-extrabold flex items-center gap-2.5 animate-in fade-in duration-200 ${
          alert.type === 'success' 
            ? 'bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300' 
            : 'bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400'
        }`}>
          {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" /> : <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />}
          <span>{alert.message}</span>
        </div>
      )}

      {/* Administrative Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gray-100 dark:border-white/5 scrollbar-hide">
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap uppercase tracking-wider ${
            activeTab === 'requests'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Pending Requests</span>
          {requests.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 bg-white/20 text-white text-[10px] rounded-full">
              {requests.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap uppercase tracking-wider ${
            activeTab === 'create'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>Direct Create Student</span>
        </button>

        <button
          onClick={() => setActiveTab('password')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap uppercase tracking-wider ${
            activeTab === 'password'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Override Passwords</span>
        </button>
      </div>

      {/* ========================================== */}
      {/* TAB 1: PENDING REQUESTS AUDIT QUEUE        */}
      {/* ========================================== */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {requests.length === 0 ? (
            <div className="text-center py-16 text-xs font-bold text-gray-400 uppercase tracking-wider bg-white dark:bg-[#111] rounded-3xl border border-gray-200 dark:border-white/10">
              No pending account creation or password reset requests in queue.
            </div>
          ) : (
            requests.map(req => (
              <div key={req._id} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:border-gray-300 dark:hover:border-white/20">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      req.type === 'account_creation' 
                        ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20' 
                        : 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-500/20'
                    }`}>
                      {req.type === 'account_creation' ? 'New Account Request' : 'Password Reset Request'}
                    </span>
                    <span className="text-xs font-extrabold text-gray-400">
                      • {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-base font-black text-gray-900 dark:text-white">
                    {req.name || "Student"} <span className="text-sm font-semibold text-gray-500">({req.rollNo})</span>
                  </h3>

                  <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                    {req.type === 'account_creation' ? (
                      <span>Requested Academic Program: <strong className="text-gray-900 dark:text-gray-200">{req.course} • {req.branch}</strong></span>
                    ) : (
                      <span>Stated Reason: <strong className="text-gray-900 dark:text-gray-200">{req.reason || "Forgotten password"}</strong></span>
                    )}
                  </p>
                </div>

                {/* Approve & Reject Action Console */}
                <div className="flex items-center gap-2.5 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-gray-100 dark:border-white/5">
                  <button
                    onClick={() => handleProcessRequest(req._id, 'reject')}
                    className="flex-1 md:flex-initial px-4 py-2 rounded-xl bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span>Reject</span>
                  </button>

                  <button
                    onClick={() => handleProcessRequest(req._id, 'approve')}
                    className="flex-1 md:flex-initial px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-sm hover:shadow-emerald-500/25"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve Request</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ========================================== */}
      {/* TAB 2: DIRECT STUDENT REGISTRATION FORM    */}
      {/* ========================================== */}
      {activeTab === 'create' && (
        <form onSubmit={handleDirectCreate} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-sm max-w-2xl space-y-4">
          <h3 className="font-extrabold text-sm text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 dark:border-white/5 pb-3">
            <UserPlus className="w-4 h-4 text-indigo-500" /> Register Student Directly
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-black mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Roll Number
              </label>
              <input
                type="text"
                placeholder="e.g. 2305581"
                value={newRollNo}
                onChange={(e) => setNewRollNo(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-bold outline-none focus:border-indigo-500 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-black mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                placeholder="e.g. Navtej Singh"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-bold outline-none focus:border-indigo-500 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-black mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Course
              </label>
              <select
                value={newCourse}
                onChange={(e) => setNewCourse(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-bold outline-none focus:border-indigo-500 dark:text-white"
              >
                <option value="B.Tech">B.Tech</option>
                <option value="M.Tech">M.Tech</option>
                <option value="BCA">BCA</option>
                <option value="MCA">MCA</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-black mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Branch
              </label>
              <select
                value={newBranch}
                onChange={(e) => setNewBranch(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-bold outline-none focus:border-indigo-500 dark:text-white"
              >
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="ME">Mechanical</option>
                <option value="CE">Civil</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              Initial Account Password
            </label>
            <input
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-bold text-indigo-600 dark:text-indigo-400 outline-none focus:border-indigo-500"
              required
            />
            <p className="text-[10px] text-gray-500 mt-1">Default is set to &apos;stunnet123&apos;. Student can change this later.</p>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 shadow-md"
            >
              {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating Profile...</> : "Register Student Immediately"}
            </button>
          </div>
        </form>
      )}

      {/* ========================================== */}
      {/* TAB 3: DIRECT PASSWORD OVERRIDE CONSOLE    */}
      {/* ========================================== */}
      {activeTab === 'password' && (
        <form onSubmit={handleDirectPasswordReset} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-sm max-w-xl space-y-4">
          <h3 className="font-extrabold text-sm text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 dark:border-white/5 pb-3">
            <KeyRound className="w-4 h-4 text-purple-500" /> Manual Password Override
          </h3>

          <div>
            <label className="block text-[11px] font-black mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              Select Student Profile
            </label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-bold outline-none focus:border-purple-500 dark:text-white"
            >
              {students.map(stu => (
                <option key={stu._id} value={stu._id}>
                  {stu.name} ({stu.rollNo}) - {stu.branch}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-black mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              New Replacement Password
            </label>
            <input
              type="text"
              placeholder="Enter new strong password"
              value={overridePassword}
              onChange={(e) => setOverridePassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-bold text-purple-600 dark:text-purple-400 outline-none focus:border-purple-500"
              required
            />
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 shadow-md"
            >
              {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Overriding Password...</> : "Override Student Password"}
            </button>
          </div>
        </form>
      )}

    </div>
  );
}

export default AdminDashboard;