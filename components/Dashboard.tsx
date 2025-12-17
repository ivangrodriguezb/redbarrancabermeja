import React, { useEffect, useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Users, UserCheck, Network, Award, TrendingUp, Flag, User as UserIcon } from 'lucide-react';
import { DashboardStats, User, UserRole } from '../types';
import { DataService } from '../services/dataService';
import { COLORS } from '../constants';

const Dashboard: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [parentName, setParentName] = useState<string>('');

  useEffect(() => {
    const loadData = async () => {
      const data = await DataService.getStats(currentUser.id);
      setStats(data);

      if (currentUser.role === UserRole.SUBLEADER && currentUser.parentId) {
         const parent = await DataService.getUserById(currentUser.parentId);
         if (parent) setParentName(parent.name);
      }
      
      setLoading(false);
    };
    loadData();
  }, [currentUser]);

  if (loading || !stats) return (
    <div className="flex h-full items-center justify-center">
      <div className="animate-spin w-12 h-12 border-4 border-mango-400 rounded-full border-t-transparent"></div>
    </div>
  );
  
  const KPICard = ({ title, value, icon: Icon, colorClass, delay, isText = false }: any) => (
    <div 
      className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm dark:shadow-neon border border-slate-100 dark:border-slate-700 flex items-center justify-between hover:shadow-md transition-all duration-300 animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex-1 min-w-0 pr-2">
        <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">{title}</p>
        <h3 className={`font-extrabold text-slate-800 dark:text-white truncate ${isText ? 'text-xl' : 'text-4xl'}`}>{value}</h3>
      </div>
      <div className={`p-4 rounded-2xl ${colorClass} shadow-inner shrink-0`}>
        <Icon size={28} />
      </div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            {currentUser.role === 'CANDIDATE' ? 'Comando Central' : `Tablero de Control`}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
            Hola, <span className="text-mango-600 dark:text-mango-400 font-bold">{currentUser.name}</span>. Aquí está tu resumen.
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 px-5 py-3 rounded-2xl shadow-sm dark:shadow-neon border border-slate-100 dark:border-slate-700 flex items-center gap-3">
          <div className="bg-mango-100 dark:bg-slate-900 p-2 rounded-lg text-mango-600 dark:text-mango-400">
            <Flag size={20} fill="currentColor" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase">Fuerza Actual</p>
            <p className="text-sm font-bold text-slate-800 dark:text-white">{currentUser.force || 'Sin Asignar'}</p>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {currentUser.role === UserRole.SUBLEADER ? (
          <>
            {/* VISTA SUBLÍDER */}
            <KPICard title="Mis Votantes" value={stats.totalVoters} icon={UserCheck} colorClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" delay={0} />
            <KPICard title="Mi Líder" value={parentName || 'Cargando...'} icon={UserIcon} colorClass="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" delay={100} isText={true} />
            <KPICard title="Mi Fuerza" value={currentUser.force || 'General'} icon={Flag} colorClass="bg-mango-100 text-mango-600 dark:bg-mango-900/30 dark:text-mango-400" delay={200} isText={true} />
            <div className="bg-gradient-to-br from-mango-400 to-green-500 dark:from-slate-800 dark:to-slate-900 dark:border dark:border-mango-500/30 rounded-3xl p-6 text-white shadow-lg dark:shadow-neon animate-slide-up" style={{ animationDelay: '300ms' }}>
               <p className="text-mango-100 dark:text-mango-300 font-bold text-xs uppercase mb-2">Meta Personal</p>
               <p className="text-sm font-medium">¡Vamos por más votantes! Tu aporte es clave para la victoria.</p>
            </div>
          </>
        ) : (
          <>
            {/* VISTA CANDIDATO / LÍDER */}
            <KPICard title="Red Total" value={stats.totalNetwork} icon={Network} colorClass="bg-mango-100 text-mango-600 dark:bg-slate-700 dark:text-mango-400" delay={0} />
            <KPICard title="Votantes" value={stats.totalVoters} icon={UserCheck} colorClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" delay={100} />
            <KPICard title="Sublíderes" value={stats.totalSubLeaders} icon={Users} colorClass="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" delay={200} />
            <KPICard title="Líderes" value={stats.totalLeaders} icon={Award} colorClass="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" delay={300} />
          </>
        )}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Growth Chart */}
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm dark:shadow-neon border border-slate-100 dark:border-slate-700 lg:col-span-2 animate-slide-up" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-8">
            <div>
               <h3 className="text-xl font-bold text-slate-800 dark:text-white">Crecimiento de la Red</h3>
               <p className="text-sm text-slate-400">Registros en los últimos 5 días</p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
               <TrendingUp size={14} /> +{stats.recentGrowth[stats.recentGrowth.length - 1]?.count} Hoy
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.recentGrowth}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a3e635" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#a3e635" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', backgroundColor: '#1e293b', color: '#fff'}}
                  itemStyle={{color: '#a3e635', fontWeight: 'bold'}}
                />
                <Area type="monotone" dataKey="count" stroke="#84cc16" strokeWidth={4} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Forces Pie Chart */}
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm dark:shadow-neon border border-slate-100 dark:border-slate-700 flex flex-col animate-slide-up" style={{ animationDelay: '500ms' }}>
           <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Competencia de Fuerzas</h3>
           <p className="text-sm text-slate-400 mb-6">¿Qué fuerza lidera la campaña?</p>
           
           <div className="flex-1 min-h-[250px] relative">
             {stats.byForce.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.byForce}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {stats.byForce.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip 
                       contentStyle={{borderRadius: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fff'}}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontSize: '11px', fontWeight: '600', color: '#94a3b8'}} />
                  </PieChart>
                </ResponsiveContainer>
             ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                   <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700 rounded-full flex items-center justify-center mb-2">
                     <Flag size={24} className="opacity-20" />
                   </div>
                   <span className="text-sm font-medium">Insuficientes datos</span>
                </div>
             )}
           </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;