import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Layout from './Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';
import Expenses from './pages/Expenses';
import Incomes from './pages/Incomes';
import Crops from './pages/Crops';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Tasks from './pages/Tasks';
import DailyPrices from './pages/DailyPrices';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const handleLogin = (token) => {
    localStorage.setItem('token', token);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="w-16 h-16 border-4 border-prime border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
      <Route path="/register" element={!isAuthenticated ? <Register onLogin={handleLogin} /> : <Navigate to="/" />} />

      {/* Protected Routes */}
      <Route path="/" element={isAuthenticated ? <Layout><Dashboard /></Layout> : <Navigate to="/login" />} />
      <Route path="/expenses" element={isAuthenticated ? <Layout><Expenses /></Layout> : <Navigate to="/login" />} />
      <Route path="/incomes" element={isAuthenticated ? <Layout><Incomes /></Layout> : <Navigate to="/login" />} />
      <Route path="/crops" element={isAuthenticated ? <Layout><Crops /></Layout> : <Navigate to="/login" />} />
      <Route path="/reports" element={isAuthenticated ? <Layout><Reports /></Layout> : <Navigate to="/login" />} />
      <Route path="/tasks" element={isAuthenticated ? <Layout><Tasks /></Layout> : <Navigate to="/login" />} />
      <Route path="/daily-prices" element={isAuthenticated ? <Layout><DailyPrices /></Layout> : <Navigate to="/login" />} />
      <Route path="/profile" element={isAuthenticated ? <Layout><Profile /></Layout> : <Navigate to="/login" />} />
      {/* Add other protected routes here */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
