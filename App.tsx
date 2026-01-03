
import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { User } from './types';
import { getUser, saveUser, logoutUser } from './services/storage';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(getUser());

  const handleLogin = (name: string, selectedSubjects: string[]) => {
    const newUser: User = { 
      name, 
      isLoggedIn: true,
      selectedSubjects 
    };
    setUser(newUser);
    saveUser(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    logoutUser();
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
};

export default App;
