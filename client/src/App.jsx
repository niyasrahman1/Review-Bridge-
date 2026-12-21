import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ReviewBridge from './pages/ReviewBridge';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('rb_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem('rb_token');
    localStorage.removeItem('rb_user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/r/:slug" element={<ReviewBridge />} />
        <Route
          path="/login"
          element={user ? <Navigate to="/dashboard" /> : <AuthPage onAuth={setUser} />}
        />
        <Route
          path="/dashboard"
          element={
            user ? (
              <Dashboard user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
      </Routes>
    </BrowserRouter>
  );
}
