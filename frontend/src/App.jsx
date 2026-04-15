import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Feed from './pages/Feed';
import Profile from './pages/Profile';

function App() {
  // Global Theme Logic
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <Router>
      <Routes>
        {/* The Landing Page */}
        <Route 
          path="/" 
          element={<Landing toggleTheme={toggleTheme} theme={theme} />} 
        />
        
        {/* The Login Page */}
        <Route path="/login" element={<Login />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/profile" element={<Profile />} />
        
        {/* We will add the /feed and /admin routes here later */}
      </Routes>
    </Router>
  );
}

export default App;