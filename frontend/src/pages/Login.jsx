import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Hexagon, Sun, Moon, ArrowRight, Loader2 } from "lucide-react";
import axios from "axios";

function Login({ toggleTheme, theme }) {
  const [rollNo, setRollNo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/login`,
        { rollNo, password }
      );
      localStorage.setItem("token", data.token);
      localStorage.setItem("userInfo", JSON.stringify(data));
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Authentication failed. Verify server connection and credentials.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-[#050505] text-gray-900 dark:text-gray-100 font-sans selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Ambient Grid and Lighting */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-indigo-500/15 to-purple-600/15 blur-[120px] rounded-full pointer-events-none z-0"></div>

      <nav className="w-full backdrop-blur-xl bg-white/70 dark:bg-black/60 border-b border-gray-200/60 dark:border-white/10 z-50 fixed top-0">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-black tracking-tighter bg-gradient-to-r from-indigo-600 to-cyan-400 bg-clip-text text-transparent"
          >
            <Hexagon className="w-6 h-6 text-indigo-600 dark:text-indigo-400 fill-indigo-600/20" />
            <span>STUNNET.</span>
          </Link>
          <button
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            className="p-2 rounded-full border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-all duration-300"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4 text-gray-800" />
            ) : (
              <Sun className="w-4 h-4 text-yellow-400" />
            )}
          </button>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center p-6 relative z-10 pt-28 pb-16">
        <div className="w-full max-w-md bg-white/80 dark:bg-[#111]/80 border border-gray-200 dark:border-white/10 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl relative backdrop-blur-2xl">
          <h2 className="text-3xl font-black mb-2 text-gray-900 dark:text-white tracking-tight">Institutional Login</h2>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-8 font-medium">
            Enter your college Roll Number and password to access the authenticated campus network.
          </p>

          {error && (
            <div className="mb-6 p-3.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl text-red-600 dark:text-red-400 text-xs font-extrabold text-center leading-relaxed">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-black mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Authorized Roll Number
              </label>
              <input
                type="text"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                placeholder="e.g. 2305581"
                className="w-full px-4 py-3.5 rounded-2xl bg-gray-100 dark:bg-white/5 border border-transparent dark:border-white/5 focus:bg-white dark:focus:bg-black focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder-gray-400 text-xs font-bold text-gray-900 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-black mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3.5 rounded-2xl bg-gray-100 dark:bg-white/5 border border-transparent dark:border-white/5 focus:bg-white dark:focus:bg-black focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder-gray-400 text-xs font-bold text-gray-900 dark:text-white"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-2xl font-black text-sm shadow-lg hover:shadow-indigo-500/25 transition-all hover:-translate-y-0.5 mt-2 flex justify-center items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Enter Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-xs text-gray-500 font-semibold border-t border-gray-100 dark:border-white/5 pt-6">
            Account registration is locked to Campus Administrators.
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-200/60 dark:border-white/10 py-6 relative z-10 bg-white/40 dark:bg-black/40 backdrop-blur-md mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-gray-500 dark:text-gray-400 text-xs font-semibold">
          <div>© 2026 STUNNET Campus Operating System. All rights reserved.</div>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-indigo-500 transition-colors">Home Portal</Link>
            <a href="#" className="hover:text-indigo-500 transition-colors">Admin Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Login;