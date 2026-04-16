import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Feed from './pages/Feed';
import Profile from './pages/Profile';

function App() {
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
        <Route path="/" element={<Landing toggleTheme={toggleTheme} theme={theme} />} />
        <Route path="/login" element={<Login toggleTheme={toggleTheme} theme={theme} />} />
        <Route path="/feed" element={<Feed toggleTheme={toggleTheme} theme={theme} />} />
        <Route path="/profile" element={<Profile toggleTheme={toggleTheme} theme={theme} />} />
      </Routes>
    </Router>
  );
}

export default App;