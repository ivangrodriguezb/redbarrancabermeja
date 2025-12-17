import React, { useState, useEffect } from 'react';
import { User } from './types';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import AddContact from './components/AddContact';
import ContactList from './components/ContactList';
import NetworkView from './components/NetworkView';
import Profile from './components/Profile';
import Login from './components/Login';
import { HashRouter } from 'react-router-dom';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentTab('dashboard');
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard': return <Dashboard currentUser={user} />;
      case 'add': return <AddContact currentUser={user} onSuccess={() => setCurrentTab('contacts')} />;
      case 'contacts': return <ContactList currentUser={user} />;
      case 'network': return <NetworkView currentUser={user} />;
      case 'profile': return <Profile user={user} />;
      default: return <Dashboard currentUser={user} />;
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <HashRouter>
          <Layout 
            user={user} 
            currentTab={currentTab} 
            onTabChange={setCurrentTab} 
            onLogout={handleLogout}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          >
            {renderContent()}
          </Layout>
      </HashRouter>
    </div>
  );
};

export default App;