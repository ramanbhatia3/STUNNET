import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Hexagon, Sun, Moon, ArrowRight } from "lucide-react";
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
        "http://localhost:5000/api/auth/login",
        { rollNo, password },
      );
      localStorage.setItem("token", data.token);
      localStorage.setItem("userInfo", JSON.stringify(data));
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Is the server running?",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#050505] text-gray-900 dark:text-gray-100 font-sans selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0"></div>

      {/* Top Navbar */}
      <nav className="w-full backdrop-blur-xl bg-white/60 dark:bg-black/50 border-b border-gray-200/50 dark:border-white/10 z-50 fixed top-0">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-black tracking-tighter bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent"
          >
            <Hexagon className="w-6 h-6 text-indigo-500" />
            STUNNET.
          </Link>
          <button
            onClick={toggleTheme}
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

      {/* Main Login Area */}
      <main className="flex-1 flex items-center justify-center p-6 relative z-10 pt-24 pb-12">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="w-full max-w-md bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-[2rem] p-8 shadow-2xl relative backdrop-blur-xl">
          <h2 className="text-3xl font-black mb-2">Welcome Back.</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8 font-medium">
            Enter your college credentials to access the campus network.
          </p>

          {error && (
            <div className="mb-6 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl text-red-600 dark:text-red-400 text-sm font-bold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                Roll Number
              </label>
              <input
                type="text"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                placeholder="e.g. 2305581"
                className="w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent dark:border-white/5 focus:bg-white dark:focus:bg-[#0a0a0a] focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder-gray-400 font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent dark:border-white/5 focus:bg-white dark:focus:bg-[#0a0a0a] focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder-gray-400 font-medium"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl font-bold text-base shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)] transition-all hover:-translate-y-0.5 mt-2 flex justify-center items-center gap-2"
            >
              {isLoading ? "Authenticating..." : "Sign In"}{" "}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-gray-500 font-medium">
            Contact the Campus Admin to get registered.
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200/50 dark:border-white/10 py-6 relative z-10 bg-white/10 dark:bg-black/10 backdrop-blur-md mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-500 dark:text-gray-400 text-sm">
          <div>© 2026 STUNNET. All rights reserved.</div>
          <div className="flex gap-6">
            <Link
              to="/"
              className="hover:text-indigo-500 transition-colors font-medium"
            >
              Home
            </Link>
            <Link
              to="/login"
              className="hover:text-indigo-500 transition-colors font-medium"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Login;
