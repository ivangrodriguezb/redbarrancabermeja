import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { DataService } from '../services/dataService';
import { Search, Trash2, MapPin, Phone, Download, MessageCircle, Eye, EyeOff, Key, Pencil, X, Save, AlertTriangle } from 'lucide-react';

interface ContactListProps {
  currentUser: User;
}

const ContactList: React.FC<ContactListProps> = ({ currentUser }) => {
  const [contacts, setContacts] = useState<User[]>([]);
  const [filter, setFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [visiblePasswordId, setVisiblePasswordId] = useState<string | null>(null);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [availableLeaders, setAvailableLeaders] = useState<User[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadContacts = async () => {
    setLoading(true);
    const direct = await DataService.getDirectContacts(currentUser.id);
    setContacts(direct);
    setLoading(false);
  };

  useEffect(() => {
    loadContacts();
  }, [currentUser]);

  const handleDelete = async (userToDelete: User) => {
    // Check if user has children before deleting
    const children = await DataService.getDirectContacts(userToDelete.id);
    
    if (children.length > 0) {
      alert(`⚠️ ¡PRECAUCIÓN! \n\n${userToDelete.name} tiene ${children.length} personas a su cargo.\n\nSi eliminas este usuario, esas personas quedarán huérfanas en el sistema.\n\nMEJOR OPCIÓN: Usa el botón "Editar/Mover" (Lápiz) para transferir este usuario a otra fuerza o cambiar su rol.`);
      return; 
    }

    if (window.confirm(`¿Estás seguro de eliminar a ${userToDelete.name}? Esta acción no se puede deshacer.`)) {
      try {
        await DataService.deleteUser(userToDelete.id);
        loadContacts();
      } catch (e) {
        alert("Error al eliminar.");
      }
    }
  };

  const openEditModal = async (user: User) => {
     setEditingUser({...user}); // Clone
     const leaders = await DataService.getAllLeaders();
     // Filter out self and children to prevent cycles (simple check: ID)
     setAvailableLeaders(leaders.filter(l => l.id !== user.id)); 
     setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingUser) return;
      setSavingEdit(true);
      try {
          // If force changed, update it. If parent changed, update it.
          await DataService.updateUser(editingUser);
          setIsEditModalOpen(false);
          loadContacts(); // Refresh list
      } catch (err) {
          alert("Error al actualizar usuario");
      } finally {
          setSavingEdit(false);
      }
  };

  // Generate Styled Excel (HTML Table)
  const handleExport = async () => {
     if (currentUser.role !== UserRole.CANDIDATE) return;
     const allUsers = await DataService.getNetworkForUser(currentUser.id);
     
     // Create Styled HTML Table
     let tableHTML = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head>
           <meta charset="UTF-8">
           <!--[if gte mso 9]>
           <xml>
            <x:ExcelWorkbook>
             <x:ExcelWorksheets>
              <x:ExcelWorksheet>
               <x:Name>Base de Datos Red</x:Name>
               <x:WorksheetOptions>
                <x:DisplayGridlines/>
               </x:WorksheetOptions>
              </x:ExcelWorksheet>
             </x:ExcelWorksheets>
            </x:ExcelWorkbook>
           </xml>
           <![endif]-->
           <style>
             table { border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; }
             th { background-color: #a3e635; color: #1e293b; border: 1px solid #000; padding: 10px; font-weight: bold; text-align: center; }
             td { border: 1px solid #ccc; padding: 8px; text-align: left; vertical-align: middle; }
             .role-leader { background-color: #ffedd5; color: #c2410c; font-weight: bold; }
             .role-sub { background-color: #dbeafe; color: #1d4ed8; }
             .role-voter { background-color: #dcfce7; color: #15803d; }
           </style>
        </head>
        <body>
           <table>
             <thead>
               <tr>
                 <th>NOMBRE</th>
                 <th>DOCUMENTO</th>
                 <th>ROL</th>
                 <th>CELULAR</th>
                 <th>DIRECCIÓN</th>
                 <th>FUERZA / JEFE</th>
                 <th>FECHA REGISTRO</th>
               </tr>
             </thead>
             <tbody>
     `;

     allUsers.forEach(u => {
        const roleName = u.role === UserRole.LEADER ? 'LÍDER' : u.role === UserRole.SUBLEADER ? 'SUBLÍDER' : 'VOTANTE';
        const roleClass = u.role === UserRole.LEADER ? 'role-leader' : u.role === UserRole.SUBLEADER ? 'role-sub' : 'role-voter';
        
        tableHTML += `
            <tr>
              <td>${u.name}</td>
              <td style="mso-number-format:'0'">${u.document}</td>
              <td class="${roleClass}">${roleName}</td>
              <td>${u.phone}</td>
              <td>${u.address}</td>
              <td>${u.force || '-'}</td>
              <td>${new Date(u.createdAt).toLocaleDateString()}</td>
            </tr>
        `;
     });

     tableHTML += `</tbody></table></body></html>`;

     const blob = new Blob([tableHTML], { type: 'application/vnd.ms-excel' });
     const url = window.URL.createObjectURL(blob);
     const link = document.createElement("a");
     link.href = url;
     link.download = `Base_Datos_Red_${new Date().toLocaleDateString()}.xls`;
     document.body.appendChild(link);
     link.click();
     document.body.removeChild(link);
  };

  const filteredContacts = contacts.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(filter.toLowerCase()) || c.document.includes(filter);
    const matchesRole = roleFilter === 'ALL' || c.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role: string) => {
      switch(role) {
          case 'LEADER': return { label: 'Líder', class: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300' };
          case 'SUBLEADER': return { label: 'Sublíder', class: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' };
          default: return { label: 'Votante', class: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' };
      }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      
      {/* Header Card */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm dark:shadow-neon border border-slate-100 dark:border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
           <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">
             {currentUser.role === UserRole.CANDIDATE ? 'Directorio de Fuerzas' : 'Mi Equipo de Trabajo'}
           </h2>
           <p className="text-slate-500 dark:text-slate-400 text-sm">Gestiona y comunícate con tu red.</p>
        </div>
        
        <div className="flex gap-3">
           <div className="bg-mango-100 dark:bg-slate-900 text-mango-800 dark:text-mango-400 px-4 py-2 rounded-xl text-sm font-bold border border-mango-200 dark:border-slate-700">
              {filteredContacts.length} Registros
           </div>
           {currentUser.role === UserRole.CANDIDATE && (
             <button 
               onClick={handleExport}
               className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 dark:bg-mango-600 dark:hover:bg-mango-500 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors shadow-lg"
             >
               <Download size={16} /> Exportar Excel
             </button>
           )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
           <div className="relative flex-1">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
             <input 
               type="text" placeholder="Buscar por nombre o cédula..." 
               value={filter} onChange={(e) => setFilter(e.target.value)}
               className="w-full pl-12 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-mango-400 text-slate-800 dark:text-white font-medium shadow-sm"
             />
           </div>
           {currentUser.role === UserRole.LEADER && (
             <select 
               value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
               className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm px-4 font-bold text-slate-600 dark:text-slate-300 outline-none focus:ring-2 focus:ring-mango-400 shadow-sm"
             >
               <option value="ALL">Todos</option>
               <option value={UserRole.SUBLEADER}>Sublíderes</option>
               <option value={UserRole.VOTER}>Votantes</option>
             </select>
           )}
      </div>

      {loading ? (
          <div className="flex justify-center py-12">
             <div className="animate-spin w-10 h-10 border-4 border-mango-400 rounded-full border-t-transparent"></div>
          </div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredContacts.map(contact => {
              const badge = getRoleBadge(contact.role);
              return (
                <div key={contact.id} className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm dark:shadow-lg hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-lg shadow-sm ${
                            contact.role === UserRole.LEADER ? 'bg-orange-500' : 
                            contact.role === UserRole.SUBLEADER ? 'bg-blue-500' : 'bg-emerald-500'
                        }`}>
                            {contact.name.charAt(0)}
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800 dark:text-white text-lg leading-tight">{contact.name}</h4>
                            <div className="flex items-center gap-2 text-xs mt-1">
                            <span className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase tracking-wide ${badge.class}`}>
                                {badge.label}
                            </span>
                            <span className="text-slate-400 font-mono">{contact.document}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex gap-1">
                        {contact.password && (
                            <button 
                            onClick={() => setVisiblePasswordId(visiblePasswordId === contact.id ? null : contact.id)}
                            className="p-2 text-slate-300 hover:text-mango-600 dark:hover:text-mango-400 transition-colors"
                            title="Ver Clave"
                            >
                            {visiblePasswordId === contact.id ? <EyeOff size={18} /> : <Key size={18} />}
                            </button>
                        )}
                        
                        {/* EDIT BUTTON (Admin Only) */}
                        {currentUser.role === UserRole.CANDIDATE && (
                            <button 
                                onClick={() => openEditModal(contact)} 
                                className="p-2 text-slate-300 hover:text-blue-500 transition-colors"
                                title="Editar / Mover"
                            >
                                <Pencil size={18} />
                            </button>
                        )}

                        <button onClick={() => handleDelete(contact)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                    </div>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-2 mt-4 pt-4 border-t border-slate-50 dark:border-slate-700">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                            <Phone size={16} className="text-slate-300" />
                            <span className="font-medium">{contact.phone || 'Sin Celular'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                            <MapPin size={16} className="text-slate-300" />
                            <span className="font-medium truncate">{contact.address || 'Sin Dirección'}</span>
                        </div>
                        {currentUser.role === UserRole.CANDIDATE && (
                             <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 mt-2">
                                <span className="uppercase font-bold">Fuerza:</span> {contact.force || 'General'}
                             </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 mt-4">
                    <a 
                        href={`https://wa.me/57${contact.phone.replace(/\D/g,'')}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl font-bold text-sm hover:bg-emerald-100 transition-colors"
                    >
                        <MessageCircle size={16} /> WhatsApp
                    </a>
                    <a 
                        href={`tel:${contact.phone}`}
                        className="flex items-center justify-center gap-2 py-2 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors"
                    >
                        <Phone size={16} /> Llamar
                    </a>
                    </div>

                    {/* Password Reveal Overlay */}
                    {visiblePasswordId === contact.id && (
                    <div className="absolute inset-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm flex items-center justify-center flex-col animate-fade-in z-10 p-6 text-center">
                        <p className="text-slate-400 text-xs font-bold uppercase mb-2">Credenciales de Acceso</p>
                        <p className="text-2xl font-mono font-bold text-slate-800 dark:text-white mb-1">{contact.document}</p>
                        <p className="text-3xl font-mono font-extrabold text-mango-600 dark:text-mango-400 bg-mango-50 dark:bg-slate-800 px-4 py-1 rounded-lg">{contact.password}</p>
                        <button 
                        onClick={() => setVisiblePasswordId(null)}
                        className="mt-4 text-sm text-slate-400 hover:text-slate-600 underline"
                        >
                        Ocultar
                        </button>
                    </div>
                    )}
                </div>
              );
            })}
          </div>
      )}

      {/* Empty State */}
      {!loading && filteredContacts.length === 0 && (
         <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
           <p className="text-slate-400 font-medium">No se encontraron resultados.</p>
         </div>
      )}

      {/* EDIT MODAL (Overlay) */}
      {isEditModalOpen && editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
              <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-3xl shadow-2xl p-8 relative">
                  <button 
                    onClick={() => setIsEditModalOpen(false)}
                    className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                      <X size={24} />
                  </button>
                  
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Editar / Mover Usuario</h3>
                  
                  <form onSubmit={handleEditSubmit} className="space-y-6">
                      
                      <div>
                          <label className="block text-sm font-bold text-slate-500 mb-1">Nombre</label>
                          <input 
                             type="text" value={editingUser.name}
                             onChange={(e) => setEditingUser({...editingUser, name: e.target.value})}
                             className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-mango-400 outline-none"
                          />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-bold text-slate-500 mb-1">Documento</label>
                            <input 
                                type="text" value={editingUser.document} disabled
                                className="w-full p-3 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 font-mono"
                            />
                         </div>
                         <div>
                            <label className="block text-sm font-bold text-slate-500 mb-1">Celular</label>
                            <input 
                                type="text" value={editingUser.phone}
                                onChange={(e) => setEditingUser({...editingUser, phone: e.target.value})}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white"
                            />
                         </div>
                      </div>

                      {/* MOVE LOGIC */}
                      <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                          <p className="text-xs font-bold text-mango-600 dark:text-mango-400 uppercase mb-3 flex items-center gap-2">
                             <AlertTriangle size={14} /> Reasignar Estructura
                          </p>
                          
                          <div className="mb-4">
                              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Fuerza Política</label>
                              <input 
                                type="text" value={editingUser.force || ''}
                                onChange={(e) => setEditingUser({...editingUser, force: e.target.value})}
                                className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white font-bold"
                              />
                          </div>

                          <div>
                              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Jefe Inmediato (Padre)</label>
                              <select 
                                 value={editingUser.parentId || ''}
                                 onChange={(e) => setEditingUser({...editingUser, parentId: e.target.value})}
                                 className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white"
                              >
                                  <option value={currentUser.id}>-- Asignar a Comando Central --</option>
                                  {availableLeaders.map(l => (
                                      <option key={l.id} value={l.id}>{l.name} ({l.role === 'LEADER' ? 'Líder' : 'Sublíder'}) - {l.force}</option>
                                  ))}
                              </select>
                          </div>
                      </div>

                      <button 
                         type="submit" 
                         disabled={savingEdit}
                         className="w-full bg-slate-900 dark:bg-mango-500 hover:bg-black text-white font-bold py-4 rounded-2xl transition-all shadow-lg flex justify-center items-center gap-2"
                      >
                         {savingEdit ? 'Guardando...' : <><Save size={20} /> Guardar Cambios</>}
                      </button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default ContactList;