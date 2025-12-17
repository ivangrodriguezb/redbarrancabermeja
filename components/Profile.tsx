import React, { useState, useEffect } from 'react';
import { User, DashboardStats } from '../types';
import { MapPin, Phone, Briefcase, Users, Hash, Award, Star, Zap } from 'lucide-react';
import { DataService } from '../services/dataService';

interface ProfileProps {
  user: User;
}

const Profile: React.FC<ProfileProps> = ({ user }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    // Fetch stats to auto-generate the profile "Level" and impact
    DataService.getStats(user.id).then(setStats);
  }, [user]);

  // Determine "Level" based on network size
  const getLevel = (count: number) => {
    if (count > 1000) return { label: 'Líder Supremo', color: 'bg-purple-600', stars: 5 };
    if (count > 500) return { label: 'Comandante', color: 'bg-red-600', stars: 4 };
    if (count > 100) return { label: 'Capitán', color: 'bg-orange-500', stars: 3 };
    if (count > 20) return { label: 'Organizador', color: 'bg-blue-500', stars: 2 };
    return { label: 'Iniciado', color: 'bg-emerald-500', stars: 1 };
  };

  const levelInfo = stats ? getLevel(stats.totalNetwork) : getLevel(0);

  return (
    <div className="max-w-5xl mx-auto pb-20 animate-fade-in">
      
      {/* 1. Identity Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-8">
        <div className="h-40 bg-gradient-to-r from-mango-400 to-green-500 relative">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
        </div>
        
        <div className="px-8 pb-8 relative">
          {/* Avatar Container */}
          <div className="absolute -top-16 left-8 p-1.5 bg-white rounded-full">
             <div className="w-32 h-32 rounded-full bg-slate-900 text-white flex items-center justify-center text-4xl font-extrabold border-4 border-white shadow-xl">
               {user.name.charAt(0)}
             </div>
          </div>

          <div className="ml-0 md:ml-40 mt-4 md:mt-0 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
             <div>
                <h1 className="text-3xl font-extrabold text-slate-800">{user.name}</h1>
                <div className="flex items-center gap-2 mt-1 text-slate-500 font-medium">
                   <span className="bg-slate-100 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide text-slate-600 border border-slate-200">
                     {user.role}
                   </span>
                   <span>•</span>
                   <span className="flex items-center gap-1"><Briefcase size={16} /> {user.force || 'Sin Fuerza'}</span>
                </div>
             </div>

             {/* Auto-Generated Badge */}
             <div className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl flex items-center gap-3">
                <div className={`p-2 rounded-lg text-white ${levelInfo.color}`}>
                   <Award size={24} />
                </div>
                <div>
                   <p className="text-xs text-slate-400 font-bold uppercase">Rango Calculado</p>
                   <p className="font-bold text-slate-800">{levelInfo.label}</p>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* 2. Auto-Generated Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-mango-100 text-mango-600 flex items-center justify-center">
               <Users size={24} />
            </div>
            <div>
               <p className="text-slate-400 text-xs font-bold uppercase">Impacto Total</p>
               <h3 className="text-2xl font-extrabold text-slate-800">{stats?.totalNetwork || 0} <span className="text-sm font-medium text-slate-400">Personas</span></h3>
            </div>
         </div>
         
         <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
               <Zap size={24} />
            </div>
            <div>
               <p className="text-slate-400 text-xs font-bold uppercase">Eficiencia</p>
               <h3 className="text-2xl font-extrabold text-slate-800">100% <span className="text-sm font-medium text-slate-400">Activo</span></h3>
            </div>
         </div>

         <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center">
               <Star size={24} />
            </div>
            <div>
               <p className="text-slate-400 text-xs font-bold uppercase">Nivel de Influencia</p>
               <div className="flex gap-1 mt-1">
                 {[...Array(5)].map((_, i) => (
                   <Star key={i} size={16} className={i < levelInfo.stars ? "fill-yellow-400 text-yellow-400" : "text-slate-200"} />
                 ))}
               </div>
            </div>
         </div>
      </div>

      {/* 3. Read-Only Details */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
         <h3 className="text-xl font-bold text-slate-800 mb-6">Información de Registro</h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Documento de Identidad</label>
               <div className="p-4 bg-slate-50 rounded-xl font-mono text-slate-700 font-bold border border-slate-100 flex items-center gap-3">
                  <Hash size={18} className="text-slate-400"/> {user.document}
               </div>
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Contacto</label>
               <div className="p-4 bg-slate-50 rounded-xl font-medium text-slate-700 border border-slate-100 flex items-center gap-3">
                  <Phone size={18} className="text-slate-400"/> {user.phone}
               </div>
            </div>
            <div className="md:col-span-2">
               <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Ubicación Registrada</label>
               <div className="p-4 bg-slate-50 rounded-xl font-medium text-slate-700 border border-slate-100 flex items-center gap-3">
                  <MapPin size={18} className="text-slate-400"/> {user.address || 'No registrada'}
               </div>
            </div>
         </div>
         
         <div className="mt-8 pt-8 border-t border-slate-100">
            <p className="text-xs text-slate-400 text-center italic">
              Este perfil se genera automáticamente basado en tu actividad en la plataforma. 
              Para actualizar datos sensibles, contacta al Comando Central.
            </p>
         </div>
      </div>

    </div>
  );
};

export default Profile;