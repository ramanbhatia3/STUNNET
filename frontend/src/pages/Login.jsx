import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import axios from 'axios';

function Login() {
  const [rollNo, setRollNo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); // Clear previous errors
    setIsLoading(true);

    try {
      // 1. Send the request to your Express backend
      const { data } = await axios.post('http://localhost:5000/api/auth/login', {
        rollNo,
        password
      });

      // 2. If successful, save the token and user data to local storage
      localStorage.setItem('token', data.token);
      localStorage.setItem('userInfo', JSON.stringify(data));

      // 3. Redirect the user to the campus feed!
      navigate('/feed');
      
    } catch (err) {
      // Catch backend errors (like "Invalid Password") and display them
      setError(err.response?.data?.message || 'Something went wrong. Is the server running?');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#050505] text-gray-900 dark:text-gray-100 flex items-center justify-center p-6 relative overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-md bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-[2rem] p-8 shadow-2xl relative z-10 backdrop-blur-xl">
        
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <h2 className="text-3xl font-black mb-2">Welcome Back.</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 font-medium">Enter your college credentials to access the campus network.</p>

        {/* Error Message Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl text-red-600 dark:text-red-400 text-sm font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold mb-2 text-gray-700 dark:text-gray-300">Roll Number</label>
            <input 
              type="text" 
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              placeholder="e.g. 2305581"
              className="w-full px-4 py-3.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent dark:border-white/5 focus:bg-white dark:focus:bg-[#0a0a0a] focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder-gray-400 font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-2 text-gray-700 dark:text-gray-300">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent dark:border-white/5 focus:bg-white dark:focus:bg-[#0a0a0a] focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder-gray-400 font-medium"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white rounded-xl font-bold text-base shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)] transition-all hover:-translate-y-0.5 mt-2 flex justify-center items-center"
          >
            {isLoading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-500 font-medium">
          Don't have an account? <br/>
          <span className="text-gray-400 dark:text-gray-500 italic mt-1 inline-block">Contact the Campus Admin to get registered.</span>
        </div>
      </div>

    </div>
  );
}

export default Login;