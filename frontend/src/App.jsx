import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import DashboardLayout from './components/DashboardLayout';
import Feed from './pages/Feed';
import Profile from './pages/Profile';
import PublicProfile from './pages/PublicProfile';
import MeetSeniors from './pages/MeetSeniors';
import Vault from './pages/Vault';
import Placements from './pages/Placements';

// Protective Route Wrapper
const ProtectedRoute = ({ children }) => {
  const userInfo = localStorage.getItem('userInfo');
  return userInfo ? children : <Navigate to="/login" />;
};

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing toggleTheme={toggleTheme} theme={theme} />} />
        <Route path="/login" element={<Login toggleTheme={toggleTheme} theme={theme} />} />

        {/* --- NEW: Auto-Redirects for old links --- */}
        <Route path="/feed" element={<Navigate to="/hub/feed" replace />} />
        <Route path="/profile" element={<Navigate to="/hub/profile" replace />} />

        {/* Protected Dashboard Routes (The Hub) */}
        <Route path="/hub" element={
          <ProtectedRoute>
            <DashboardLayout toggleTheme={toggleTheme} theme={theme} />
          </ProtectedRoute>
        }>
          {/* Sub-routes that render inside the Dashboard Layout */}
          <Route index element={<Navigate to="/hub/feed" />} />
          <Route path="feed" element={<Feed />} />
          <Route path="profile" element={<Profile />} />
          <Route path="student/:id" element={<PublicProfile />} />
          
          <Route path="vault" element={<Vault />} />
          <Route path="seniors" element={<MeetSeniors />} />
          <Route path="placements" element={<Placements />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;