import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Hexagon, Home, Megaphone, Search as SearchIcon, BookOpen, Users, Briefcase, Bell, User as UserIcon, Sun, Moon, Menu, X } from 'lucide-react';
import axios from 'axios';

function DashboardLayout({ toggleTheme, theme }) {
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // Mobile Menu State
  
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) setUser(JSON.parse(userInfo));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  // Debounced Search Logic
  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const delayDebounceFn = setTimeout(async () => {
        try {
          const token = localStorage.getItem('token');
          const { data } = await axios.get(`http://localhost:5000/api/users/search?keyword=${searchQuery}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setSearchResults(data);
          setIsSearching(true);
        } catch (error) {
          console.error("Search error", error);
        }
      }, 300);
      return () => clearTimeout(delayDebounceFn);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [searchQuery]);

  const handleResultClick = (id) => {
    setSearchQuery('');
    setIsSearching(false);
    navigate(`/hub/student/${id}`);
  };

  const isActive = (path) => location.pathname.includes(path);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#050505] text-gray-900 dark:text-gray-100 font-sans selection:bg-indigo-500 selection:text-white relative">
      
      {/* Top Navbar */}
      <nav className="fixed top-0 w-full backdrop-blur-xl bg-white/90 dark:bg-black/90 border-b border-gray-200 dark:border-white/10 z-50 h-16 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 md:px-6 flex justify-between items-center gap-4">
          
          <div className="flex items-center gap-2">
            {/* Mobile Hamburger Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
              className="md:hidden p-1.5 -ml-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <Link to="/hub/feed" className="flex items-center gap-2 text-xl font-black tracking-tight text-indigo-600 dark:text-indigo-400 shrink-0">
              <Hexagon className="w-6 h-6 fill-indigo-600/20" /> <span className="hidden sm:block">STUNNET.</span>
            </Link>
          </div>
          
          {/* Search Bar */}
          <div className="flex-1 max-w-md relative hidden sm:block">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search students..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-100 dark:bg-white/5 border border-transparent dark:border-white/10 text-sm rounded-full pl-10 pr-4 py-2 outline-none focus:bg-white dark:focus:bg-black focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
              />
            </div>
            
            {/* Search Dropdown */}
            {isSearching && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl overflow-hidden z-50 max-h-96 overflow-y-auto">
                {searchResults.length > 0 ? (
                  searchResults.map(result => (
                    <button key={result._id} onClick={() => handleResultClick(result._id)} className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors border-b border-gray-100 dark:border-white/5 last:border-0 text-left">
                      <img src={result.profilePicture} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <div className="font-bold text-sm">{result.name}</div>
                        <div className="text-xs text-gray-500">{result.rollNo} • {result.branch}</div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-center text-sm text-gray-500">No students found.</div>
                )}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-1.5 md:gap-3 shrink-0">
            <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors relative text-gray-600 dark:text-gray-300">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-black"></span>
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-full border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-all duration-300">
              {theme === 'light' ? <Moon className="w-4 h-4 text-gray-800" /> : <Sun className="w-4 h-4 text-yellow-400" />}
            </button>
            <div className="h-6 w-px bg-gray-200 dark:bg-white/10 mx-1 hidden md:block"></div>
            <Link to="/hub/profile" className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-white/5 px-2 py-1 rounded-lg transition-colors">
              <img src={user.profilePicture || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3485.jpg"} alt="avatar" className="w-7 h-7 rounded-full object-cover border border-gray-200 dark:border-white/10" />
              <span className="text-sm font-bold hidden sm:block">{user.name.split(' ')[0]}</span>
            </Link>
            <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-500 hover:text-red-500 transition-colors" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-16 md:pt-24 pb-12 flex flex-col md:flex-row gap-8 items-start relative">
        
        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
        )}

        {/* Universal Sidebar (Slide-in on mobile, sticky on desktop) */}
        <aside className={`fixed md:sticky top-0 md:top-24 left-0 h-screen md:h-auto w-64 bg-white dark:bg-[#050505] md:bg-transparent md:dark:bg-transparent z-40 border-r border-gray-200 dark:border-white/10 md:border-none transform transition-transform duration-300 ease-in-out p-6 md:p-0 pt-20 md:pt-0 overflow-y-auto ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-3">Campus Hub</div>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/hub/feed" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${isActive('/feed') ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}`}>
            <Home className="w-4 h-4" /> The Feed
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/hub/vault" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${isActive('/vault') ? 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}`}>
            <BookOpen className="w-4 h-4" /> Resource Vault
          </Link>
          
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 mt-8 px-3">Network</div>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/hub/seniors" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${isActive('/seniors') ? 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}`}>
            <Users className="w-4 h-4" /> Meet Seniors
          </Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/hub/placements" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${isActive('/placements') ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}`}>
            <Briefcase className="w-4 h-4" /> Placements Cell
          </Link>

          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 mt-8 px-3">Personal</div>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/hub/profile" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${isActive('/profile') ? 'bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}`}>
            <UserIcon className="w-4 h-4" /> My Profile
          </Link>
        </aside>

        {/* Center Content Column */}
        <main className="flex-1 w-full max-w-2xl min-h-[500px] mt-6 md:mt-0">
          <div onClick={() => setIsSearching(false)}> 
            <Outlet /> 
          </div>
        </main>

      </div>
    </div>
  );
}

export default DashboardLayout;