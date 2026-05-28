import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// Look here! PenSquare is now correctly imported 👇
import { Sun, Moon, Hexagon, BookOpen, Search, Megaphone, Users, Briefcase, LogOut, UserCircle, PenSquare } from 'lucide-react';

function Landing({ toggleTheme, theme }) {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Check if someone is logged in when the landing page loads
  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) setUser(JSON.parse(userInfo));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    setUser(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#050505] text-gray-900 dark:text-gray-100 font-sans selection:bg-indigo-500 selection:text-white relative overflow-hidden flex flex-col">
      
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none z-0"></div>

      {/* Top Navbar */}
      <nav className="w-full backdrop-blur-xl bg-white/60 dark:bg-black/50 border-b border-gray-200/50 dark:border-white/10 z-50 fixed top-0">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-xl font-black tracking-tighter bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent">
            <Hexagon className="w-6 h-6 text-indigo-500" />
            STUNNET.
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="p-2 rounded-full border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-all duration-300">
              {theme === 'light' ? <Moon className="w-4 h-4 text-gray-800" /> : <Sun className="w-4 h-4 text-yellow-400" />}
            </button>
            
            {/* If logged in, show Profile and Logout in the corner */}
            {user && (
              <>
                <div className="h-6 w-px bg-gray-300 dark:bg-white/10"></div>
                <Link to="/hub/profile" className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-indigo-500 transition-colors">
                  <UserCircle className="w-5 h-5" /> <span className="hidden sm:block">Profile</span>
                </Link>
                <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 relative pt-32 pb-16 px-6 flex flex-col items-center text-center max-w-5xl mx-auto z-10 w-full">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-500/15 dark:bg-indigo-600/15 blur-[100px] rounded-full pointer-events-none"></div>
        
        {/* LOGGED IN VIEW: The Welcome Hub */}
        {user ? (
          <div className="w-full flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4 leading-[1.1]">
              Welcome back, <br />
              <span className="bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-400 bg-clip-text text-transparent drop-shadow-sm">
                {user.name ? user.name.split(' ')[0] : 'Student'}!
              </span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-10 font-medium">Where do you want to go today?</p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-3xl">
              <Link to="/hub/feed" className="p-6 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl hover:border-indigo-500/50 hover:-translate-y-1 transition-all group flex flex-col items-center gap-3">
                <Megaphone className="w-8 h-8 text-indigo-500 group-hover:scale-110 transition-transform" />
                <span className="font-bold">Announcements</span>
              </Link>
              <Link to="/hub/feed" className="p-6 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl hover:border-cyan-500/50 hover:-translate-y-1 transition-all group flex flex-col items-center gap-3">
                <PenSquare className="w-8 h-8 text-cyan-500 group-hover:scale-110 transition-transform" />
                <span className="font-bold">Student Blogs</span>
              </Link>
              <Link to="/hub/feed" className="p-6 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl hover:border-pink-500/50 hover:-translate-y-1 transition-all group flex flex-col items-center gap-3">
                <Search className="w-8 h-8 text-pink-500 group-hover:scale-110 transition-transform" />
                <span className="font-bold">Lost & Found</span>
              </Link>
              <Link to="/hub/seniors" className="p-6 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl hover:border-purple-500/50 hover:-translate-y-1 transition-all group flex flex-col items-center gap-3">
                <Users className="w-8 h-8 text-purple-500 group-hover:scale-110 transition-transform" />
                <span className="font-bold">Meet Seniors</span>
              </Link>
              <Link to="/hub/vault" className="p-6 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl hover:border-blue-500/50 hover:-translate-y-1 transition-all group flex flex-col items-center gap-3">
                <BookOpen className="w-8 h-8 text-blue-500 group-hover:scale-110 transition-transform" />
                <span className="font-bold">Resource Vault</span>
              </Link>
              <Link to="/hub/placements" className="p-6 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl hover:border-green-500/50 hover:-translate-y-1 transition-all group flex flex-col items-center gap-3">
                <Briefcase className="w-8 h-8 text-green-500 group-hover:scale-110 transition-transform" />
                <span className="font-bold">Placements</span>
              </Link>
            </div>
          </div>
        ) : (
          
          /* LOGGED OUT VIEW: The Marketing Page */
          <>
            <div className="inline-flex items-center gap-2 mb-6 px-3 py-1.5 rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              V1.0 is now live on campus
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 leading-[1.1]">
              The entire campus. <br />
              <span className="bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-400 bg-clip-text text-transparent drop-shadow-sm">
                In your pocket.
              </span>
            </h1>
            
            <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 max-w-xl mb-10 font-medium">
              Ditch the chaotic WhatsApp groups. Share notes, recover lost items, and build your digital college legacy on STUNNET.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
              <Link to="/login" className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-base shadow-[0_0_30px_-10px_rgba(99,102,241,0.5)] transition-all hover:-translate-y-0.5">
                Student Login
              </Link>
              <button className="px-6 py-3 bg-white/50 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl font-bold text-base transition-all hover:-translate-y-0.5">
                Admin Portal
              </button>
            </div>
          </>
        )}
      </main>

      {/* Only show the marketing features if logged out */}
      {!user && (
        <>
          <section className="py-16 px-6 max-w-6xl mx-auto relative z-10 w-full">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Everything you need to survive.</h2>
              <p className="text-lg text-gray-500">Built by students, for students.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-3xl bg-white dark:bg-[#111] border border-gray-100 dark:border-white/5 hover:border-indigo-500/50 transition-all duration-300 group">
                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center rounded-xl mb-5 group-hover:-translate-y-1 transition-transform duration-300">
                  <BookOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">Resource Vault</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Access notes, previous year papers, and specialized study materials dropped by your seniors.</p>
              </div>
              <div className="p-6 rounded-3xl bg-white dark:bg-[#111] border border-gray-100 dark:border-white/5 hover:border-cyan-500/50 transition-all duration-300 group">
                <div className="w-12 h-12 bg-cyan-50 dark:bg-cyan-500/10 flex items-center justify-center rounded-xl mb-5 group-hover:-translate-y-1 transition-transform duration-300">
                  <Search className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">Lost & Found</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Dropped your ID or keys? Upload an image and let the campus hive-mind track it down instantly.</p>
              </div>
              <div className="p-6 rounded-3xl bg-white dark:bg-[#111] border border-gray-100 dark:border-white/5 hover:border-purple-500/50 transition-all duration-300 group">
                <div className="w-12 h-12 bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center rounded-xl mb-5 group-hover:-translate-y-1 transition-transform duration-300">
                  <Megaphone className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">Announcements</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Get verified alerts directly from the Admin. No more fake news or missed assignment deadlines.</p>
              </div>
            </div>
          </section>

          <section className="py-16 px-6 relative z-10 w-full">
            <div className="max-w-4xl mx-auto bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[2.5rem] p-10 md:p-16 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/20 rounded-full blur-3xl"></div>
              <h2 className="text-3xl md:text-5xl font-black text-white mb-4 relative z-10">Stop missing out. <br/> Join the network.</h2>
              <p className="text-indigo-100 text-base md:text-lg max-w-xl mx-auto mb-8 relative z-10">Contact your campus Admin to get your Roll Number registered and start connecting with your batchmates today.</p>
              <Link to="/login" className="inline-block px-8 py-3.5 bg-white text-indigo-600 hover:bg-gray-100 rounded-xl font-bold text-base transition-all hover:-translate-y-0.5 shadow-xl relative z-10">Get Started Now</Link>
            </div>
          </section>
        </>
      )}

      {/* Footer */}
      <footer className="border-t border-gray-200/50 dark:border-white/10 py-6 relative z-10 bg-white/10 dark:bg-black/10 backdrop-blur-md mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-500 dark:text-gray-400 text-sm">
          <div>© 2026 STUNNET. All rights reserved.</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-indigo-500 transition-colors">Privacy</a>
            <a href="#" className="hover:text-indigo-500 transition-colors">Terms</a>
            <a href="#" className="hover:text-indigo-500 transition-colors">Admin Contact</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default Landing;