import { useState, useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import MapPage from './pages/MapPage';
import './index.css';

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('sipena_token');
    const savedUser = localStorage.getItem('sipena_user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('sipena_token');
    localStorage.removeItem('sipena_user');
    setUser(null);
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return <MapPage user={user} onLogout={handleLogout} />;
}
