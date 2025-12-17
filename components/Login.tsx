import React, { useState } from 'react';
import { Flag, ArrowRight, Loader2, User as UserIcon, Lock } from 'lucide-react';
import { DataService } from '../services/dataService';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [document, setDocument] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await DataService.login(document, password);
      if (user) {
        onLogin(user);
      } else {
        setError('Credenciales inválidas.');
      }
    } catch (err) {
      setError('Error de conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* Left Side - Visual */}
      <div className="hidden lg:flex lg:w-1/2 bg-mango-400 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-mango-500 to-green-600 opacity-90"></div>
        {/* Abstract Shapes */}
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-yellow-300/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 text-white max-w-lg">
          <div className="mb-8 inline-flex p-4 bg-white/20 backdrop-blur-md rounded-2xl shadow-xl border border-white/30">
            <Flag size={48} className="text-white" fill="currentColor" />
          </div>
          <h1 className="text-6xl font-extrabold tracking-tight mb-6">RED<br/>BARRANCA<span className="text-mango-200">BERMEJA</span></h1>
          <p className="text-xl text-mango-50 font-medium leading-relaxed">
            La plataforma de gestión electoral más avanzada. 
            Conecta, organiza y visualiza tu fuerza política en tiempo real.
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden text-center mb-10">
             <div className="inline-flex p-3 bg-mango-500 rounded-xl shadow-lg mb-4">
               <Flag size={32} className="text-white" fill="currentColor" />
             </div>
             <h2 className="text-3xl font-bold text-slate-800">RED BARRANCA</h2>
          </div>

          <div className="bg-white p-10 rounded-3xl shadow-xl border border-slate-100">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Bienvenido</h2>
            <p className="text-slate-500 mb-8">Ingresa tus credenciales para acceder al panel.</p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 ml-1">Documento de Identidad</label>
                <div className="relative group">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-mango-500 transition-colors" size={20} />
                  <input 
                    type="text" 
                    value={document}
                    onChange={(e) => setDocument(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-mango-400 focus:border-transparent transition-all font-medium text-slate-800"
                    placeholder="Ej. 123456789"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 ml-1">Contraseña</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-mango-500 transition-colors" size={20} />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-mango-400 focus:border-transparent transition-all font-medium text-slate-800"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 font-medium flex items-center animate-pulse">
                  {error}
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-mango-500 hover:bg-mango-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-mango-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="animate-spin" /> : <>Ingresar <ArrowRight size={20} /></>}
              </button>
            </form>
          </div>
          
          <p className="text-center text-slate-400 text-sm mt-8">
            &copy; 2025 Red Barrancabermeja. Tecnología Segura.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;