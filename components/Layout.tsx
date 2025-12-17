import React, { useEffect } from 'react';
import { User, UserRole } from '../types';
import { 
  LayoutDashboard, UserPlus, Users, Share2, UserCircle, LogOut, Flag, Moon, Sun
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  currentTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, currentTab, onTabChange, onLogout, isDarkMode, toggleTheme }) => {
  
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const navItems = [
    { id: 'dashboard', label: 'Tablero', icon: LayoutDashboard },
    { id: 'add', label: 'Registrar', icon: UserPlus },
    { id: 'contacts', label: 'Directorio', icon: Users },
    { id: 'network', label: 'Mi Red', icon: Share2 },
    { id: 'profile', label: 'Perfil', icon: UserCircle },
  ];

  const roleLabel = user.role === UserRole.CANDIDATE ? 'Candidato' : user.role === UserRole.LEADER ? 'Líder de Fuerza' : user.role === UserRole.SUBLEADER ? 'Sublíder' : 'Votante';

  return (
    <div className={`flex h-screen font-sans overflow-hidden transition-colors duration-300 ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col w-72 border-r transition-colors duration-300 z-30 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className={`p-8 border-b flex items-center gap-3 ${isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-slate-50/50'}`}>
          <div className={`p-2.5 rounded-xl shadow-lg flex items-center justify-center ${isDarkMode ? 'bg-slate-800 text-mango-400 shadow-neon' : 'bg-gradient-to-br from-mango-400 to-green-500 text-white shadow-mango-500/20'}`}>
            <Flag size={24} fill="currentColor" />
          </div>
          <div>
            <h1 className={`text-lg font-extrabold tracking-tight leading-none ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>RED<br/>BARRANCA</h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 font-medium group ${
                currentTab === item.id 
                  ? (isDarkMode ? 'bg-slate-800 text-mango-400 shadow-neon border border-slate-700' : 'bg-mango-50 text-mango-700 shadow-sm ring-1 ring-mango-200')
                  : (isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900')
              }`}
            >
              <item.icon size={22} className={`transition-transform group-hover:scale-110 ${currentTab === item.id ? (isDarkMode ? 'text-mango-400' : 'text-mango-500') : (isDarkMode ? 'text-slate-500' : 'text-slate-400')}`} />
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* User Footer & Theme Toggle */}
        <div className={`p-6 border-t ${isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-slate-50/50'}`}>
           {/* Dark Mode Toggle */}
           <button 
             onClick={toggleTheme}
             className={`w-full mb-4 flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${isDarkMode ? 'bg-slate-800 border-slate-700 text-mango-400 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'}`}
           >
              <span className="text-xs font-bold uppercase tracking-wider">Modo {isDarkMode ? 'Neón' : 'Claro'}</span>
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
           </button>

           <div className={`p-4 rounded-2xl border shadow-sm mb-4 flex items-center gap-3 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
             <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-mango-400 to-mango-600 text-white font-bold text-sm shadow-md">
                {getInitials(user.name)}
             </div>
             <div className="flex-1 min-w-0">
               <p className={`text-sm font-bold truncate ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{user.name}</p>
               <p className="text-xs text-slate-500 truncate font-medium">
                 {roleLabel}
               </p>
             </div>
           </div>
           
           <button 
             onClick={onLogout}
             className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-all text-sm font-bold ${isDarkMode ? 'border-slate-700 text-slate-400 hover:bg-red-900/20 hover:text-red-400 hover:border-red-900/50' : 'border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50'}`}
           >
             <LogOut size={16} />
             Cerrar Sesión
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        
        {/* Mobile Header */}
        <header className={`md:hidden h-20 flex items-center justify-between px-6 border-b z-20 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg shadow-md ${isDarkMode ? 'bg-slate-800 text-mango-400 shadow-neon' : 'bg-mango-500 text-white'}`}>
              <Flag size={20} fill="currentColor" />
            </div>
            <span className={`font-extrabold text-lg tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Red BCA</span>
          </div>
          
          <div className="flex gap-2">
            <button 
                onClick={toggleTheme}
                className={`p-2 rounded-full transition-colors ${isDarkMode ? 'bg-slate-800 text-mango-400' : 'bg-slate-100 text-slate-500'}`}
            >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
                onClick={onLogout}
                className={`p-2 rounded-full transition-colors ${isDarkMode ? 'bg-slate-800 text-slate-400 hover:text-red-400' : 'bg-slate-100 text-slate-500 hover:text-red-500'}`}
            >
                <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Content Scrollable */}
        <div className={`flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8 scroll-smooth ${isDarkMode ? 'bg-slate-950' : 'bg-slate-50/50'}`}>
          {children}
        </div>

        {/* Mobile Bottom Navigation */}
        <div className={`md:hidden fixed bottom-0 left-0 right-0 border-t flex justify-around items-center px-2 py-3 pb-safe z-30 rounded-t-2xl ${isDarkMode ? 'bg-slate-900 border-slate-800 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.5)]' : 'bg-white border-slate-200 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)]'}`}>
           {navItems.map((item) => (
             <button
               key={item.id}
               onClick={() => onTabChange(item.id)}
               className={`flex flex-col items-center justify-center p-2 rounded-xl w-full transition-all ${
                 currentTab === item.id 
                   ? (isDarkMode ? 'text-mango-400 scale-105' : 'text-mango-600 scale-105')
                   : (isDarkMode ? 'text-slate-500' : 'text-slate-400')
               }`}
             >
               <item.icon size={24} className={currentTab === item.id && !isDarkMode ? 'fill-mango-100' : ''} />
               <span className="text-[10px] font-bold mt-1">{item.label}</span>
             </button>
           ))}
        </div>
      </main>
    </div>
  );
};

export default Layout;