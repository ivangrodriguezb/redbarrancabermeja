import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { DataService } from '../services/dataService';
import { Users, User as UserIcon, ChevronRight } from 'lucide-react';

const NetworkView: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [networkUsers, setNetworkUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [columns, setColumns] = useState<User[][]>([]);
  const [selectedPath, setSelectedPath] = useState<string[]>([]); // Array of User IDs selected in each column

  useEffect(() => {
    const loadData = async () => {
      const direct = await DataService.getDirectContacts(currentUser.id);
      setColumns([direct]);
      setLoading(false);
    };
    loadData();
  }, [currentUser]);

  const handleSelect = async (user: User, colIndex: number) => {
    // 1. Update selection path (cut off anything deeper than current column)
    const newPath = selectedPath.slice(0, colIndex);
    newPath.push(user.id);
    setSelectedPath(newPath);

    // 2. Fetch children for the next column
    const children = await DataService.getDirectContacts(user.id);
    
    // 3. Update columns: Keep columns up to current, add new children column
    const newColumns = columns.slice(0, colIndex + 1);
    if (children.length > 0) {
      newColumns.push(children);
    }
    setColumns(newColumns);
  };

  if (loading) return <div className="p-12 text-center"><div className="animate-spin w-8 h-8 border-4 border-mango-500 rounded-full border-t-transparent mx-auto"></div></div>;

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col animate-fade-in">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Explorador de Red</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Navega horizontalmente por la jerarquía.</p>
      </div>

      <div className="flex-1 flex gap-4 overflow-x-auto pb-4 items-stretch">
        {/* Render each column */}
        {columns.map((columnUsers, colIndex) => (
          <div key={colIndex} className="min-w-[320px] w-[320px] bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:shadow-neon border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
             <div className="p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 font-bold text-slate-700 dark:text-slate-300 text-sm uppercase tracking-wide flex justify-between">
                <span>Nivel {colIndex + 1}</span>
                <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 rounded-full text-xs flex items-center">{columnUsers.length}</span>
             </div>
             <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                {columnUsers.length === 0 ? (
                  <div className="text-center p-8 text-slate-400 text-sm italic">Sin registros en este nivel</div>
                ) : (
                  columnUsers.map(u => {
                    const isSelected = selectedPath[colIndex] === u.id;
                    const roleLabel = u.role === UserRole.LEADER ? 'Líder' : u.role === UserRole.SUBLEADER ? 'Sublíder' : 'Votante';
                    return (
                      <div 
                        key={u.id}
                        onClick={() => handleSelect(u, colIndex)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                          isSelected 
                            ? 'bg-mango-50 dark:bg-slate-800 border-mango-300 dark:border-mango-500/50 shadow-md ring-1 ring-mango-200 dark:ring-mango-500/30' 
                            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                           u.role === UserRole.LEADER ? 'bg-mango-500' :
                           u.role === UserRole.SUBLEADER ? 'bg-blue-500' : 'bg-emerald-500'
                         }`}>
                           {u.name.charAt(0)}
                         </div>
                         <div className="flex-1 min-w-0">
                           <h4 className={`font-bold text-sm truncate ${isSelected ? 'text-mango-900 dark:text-mango-400' : 'text-slate-800 dark:text-white'}`}>{u.name}</h4>
                           <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{roleLabel} • {u.force || 'General'}</p>
                         </div>
                         {/* Show chevron if likely to have children (Leader/Sub) */}
                         {(u.role === UserRole.LEADER || u.role === UserRole.SUBLEADER) && (
                           <ChevronRight size={16} className={isSelected ? 'text-mango-500' : 'text-slate-300 dark:text-slate-600'} />
                         )}
                      </div>
                    );
                  })
                )}
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NetworkView;