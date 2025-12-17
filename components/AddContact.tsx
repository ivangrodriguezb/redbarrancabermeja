import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { Save, AlertTriangle, Flag, CheckCircle, MapPin, User as UserIcon, Phone, FileText, Hash, Info, XCircle, UserPlus } from 'lucide-react';
import { DataService } from '../services/dataService';
import confetti from 'canvas-confetti';

interface AddContactProps {
  currentUser: User;
  onSuccess: () => void;
}

const AddContact: React.FC<AddContactProps> = ({ currentUser, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    document: '',
    phone: '',
    address: '',
    occupation: '',
    role: UserRole.VOTER,
    force: currentUser.force || '',
    notes: ''
  });
  const [existingForces, setExistingForces] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Custom Error Object to distinguish Duplicates vs System Errors
  const [customError, setCustomError] = useState<{ type: 'DUPLICATE' | 'SYSTEM', title: string, message: string, detail?: string } | null>(null);
  
  // State for success view: 'CREDENTIALS' (Leaders) or 'SIMPLE' (Voters)
  const [successType, setSuccessType] = useState<'CREDENTIALS' | 'SIMPLE' | null>(null);
  const [createdUser, setCreatedUser] = useState<{name: string, doc: string, pass?: string, role: string} | null>(null);

  useEffect(() => {
    DataService.getForces().then(setExistingForces);
  }, []);

  const getNextRole = () => {
    switch (currentUser.role) {
      case UserRole.CANDIDATE: return UserRole.LEADER;
      case UserRole.LEADER: return UserRole.SUBLEADER; 
      case UserRole.SUBLEADER: return UserRole.VOTER;
      default: return UserRole.VOTER;
    }
  };

  useEffect(() => {
    setFormData(prev => ({ ...prev, role: getNextRole() }));
  }, [currentUser]);

  const generatePassword = (name: string, doc: string) => {
    const initial = name.trim().charAt(0).toUpperCase();
    return `${initial}${doc}`;
  };

  const triggerCelebration = () => {
     const count = 200;
     const defaults = {
       origin: { y: 0.7 },
       colors: ['#a3e635', '#ecfccb', '#84cc16', '#ffffff'] // Mango Colors
     };

     function fire(particleRatio: number, opts: any) {
       confetti({
         ...defaults,
         ...opts,
         particleCount: Math.floor(count * particleRatio)
       });
     }

     fire(0.25, { spread: 26, startVelocity: 55 });
     fire(0.2, { spread: 60 });
     fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
     fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
     fire(0.1, { spread: 120, startVelocity: 45 });
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setCustomError(null);

    try {
      if (!formData.document) throw new Error("El Documento de Identidad es obligatorio.");
      if (!formData.name) throw new Error("El Nombre es obligatorio.");
      if (!formData.address) throw new Error("La Dirección/Barrio es obligatoria.");
      if (currentUser.role === UserRole.CANDIDATE && !formData.force) throw new Error("Debes asignar una Fuerza Política.");

      // Check duplicate
      const check = await DataService.checkUserByDocument(formData.document);
      if (check.exists && check.user) {
         // INTERACTIVE DUPLICATE ERROR (Green/Dark)
         setCustomError({
            type: 'DUPLICATE',
            title: '¡Ya está registrado!',
            message: `Esta persona ya pertenece a la estructura.`,
            detail: `Fuerza: ${check.user.force || 'General'} \n Líder: ${check.parentName}`
         });
         setLoading(false);
         return; // Stop execution
      }

      // Generate password ONLY if NOT a Voter
      let password = '';
      if (formData.role !== UserRole.VOTER) {
        password = generatePassword(formData.name, formData.document);
      }

      const newUser: User = {
        id: '',
        ...formData,
        parentId: currentUser.id,
        createdAt: new Date().toISOString(),
        password: password, // Empty for voters
        skills: [],
        avatarUrl: ''
      };

      await DataService.addUser(newUser);
      
      setCreatedUser({
        name: formData.name,
        doc: formData.document,
        pass: password,
        role: formData.role
      });

      // TRIGGER FIESTA
      triggerCelebration();

      if (formData.role !== UserRole.VOTER) {
        setSuccessType('CREDENTIALS');
      } else {
        setSuccessType('SIMPLE');
      }
      
    } catch (err: any) {
      setCustomError({
          type: 'SYSTEM',
          title: 'Error de Sistema',
          message: err.message || 'Error desconocido'
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '', document: '', phone: '', address: '', occupation: '', 
      role: getNextRole(), 
      force: currentUser.role === UserRole.CANDIDATE ? '' : (currentUser.force || ''), 
      notes: ''
    });
    setSuccessType(null);
    setCreatedUser(null);
    setCustomError(null);
  };

  // --- Success View: Credentials (Leaders/Subleaders) ---
  if (successType === 'CREDENTIALS' && createdUser) {
    return (
      <div className="max-w-md mx-auto mt-8 animate-slide-up">
        <div className="bg-white rounded-3xl shadow-2xl border-4 border-mango-400 overflow-hidden relative">
          <div className="p-10 text-center space-y-6">
            <div className="w-24 h-24 bg-mango-100 text-mango-600 rounded-full flex items-center justify-center mx-auto shadow-inner animate-bounce-short">
              <CheckCircle size={48} />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-slate-800">¡Excelente Trabajo!</h2>
              <p className="text-slate-500 font-medium mt-2">Nuevo Líder agregado a tu red.</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left space-y-4">
               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Usuario</p>
                    <p className="text-xl font-mono font-bold text-slate-800 select-all">{createdUser.doc}</p>
                 </div>
                 <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Contraseña</p>
                    <p className="text-xl font-mono font-bold text-mango-600 select-all bg-white border border-slate-200 px-2 rounded-lg text-center">
                      {createdUser.pass}
                    </p>
                 </div>
               </div>
            </div>
            <button onClick={() => { resetForm(); onSuccess(); }} className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-2xl transition-all">
              Continuar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Success View: Simple (Voters) ---
  if (successType === 'SIMPLE' && createdUser) {
    return (
      <div className="max-w-md mx-auto mt-8 animate-slide-up">
        <div className="bg-white rounded-3xl shadow-2xl border-b-8 border-mango-500 overflow-hidden relative text-center p-10 space-y-6">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-mango-300 to-green-500"></div>
            
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm mb-2 animate-bounce-short">
              <CheckCircle size={40} />
            </div>
            
            <div>
                <h2 className="text-4xl font-extrabold text-slate-800 tracking-tight">¡REGISTRADO!</h2>
                <p className="text-slate-500 font-medium text-lg mt-2">
                La red sigue creciendo gracias a ti.
                </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-sm text-slate-400 uppercase font-bold">Nuevo Miembro</p>
                <p className="text-xl font-bold text-slate-800">{createdUser.name}</p>
            </div>

            <div className="pt-2 flex flex-col gap-3">
                <button onClick={resetForm} className="w-full bg-mango-500 hover:bg-mango-600 text-white font-extrabold py-4 rounded-2xl transition-all shadow-lg shadow-mango-500/30 hover:scale-[1.02]">
                   <UserPlus size={20} className="inline mr-2" /> Agregar Otro (Rápido)
                </button>
                <button onClick={onSuccess} className="text-slate-400 hover:text-slate-600 font-bold py-2 text-xs uppercase tracking-wider">
                  Volver al Directorio
                </button>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-10">
      {/* Header */}
      <div className="mb-8 text-center animate-fade-in">
         <h1 className="text-3xl font-extrabold text-slate-800">Registrar Nuevo Miembro</h1>
         <p className="text-slate-500 font-medium mt-2">
            Agregando a la estructura de <span className="text-mango-600 font-bold">{currentUser.force || 'Campaña'}</span>
         </p>
      </div>

      <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden animate-slide-up relative">
        
        {/* Custom Error Overlay (Duplicate) - STYLISH DARK GREEN */}
        {customError && customError.type === 'DUPLICATE' && (
           <div className="absolute inset-0 z-10 bg-white/80 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
              <div className="bg-slate-800 text-white p-8 rounded-3xl shadow-2xl max-w-md w-full border border-slate-700 relative overflow-hidden">
                 {/* Decorative background circle */}
                 <div className="absolute -top-10 -right-10 w-32 h-32 bg-mango-500 rounded-full blur-3xl opacity-20"></div>
                 
                 <div className="flex flex-col items-center text-center">
                    <div className="bg-slate-700 p-4 rounded-full mb-4 ring-4 ring-slate-600">
                       <UserIcon size={40} className="text-mango-400" />
                    </div>
                    <h3 className="text-2xl font-extrabold text-mango-50 mb-2">{customError.title}</h3>
                    <p className="text-slate-300 font-medium mb-6 text-lg">{customError.message}</p>
                    
                    <div className="bg-slate-900/50 rounded-xl p-4 w-full mb-6 border border-slate-700">
                        <p className="text-sm text-slate-400 uppercase font-bold mb-1">Pertenece a:</p>
                        <p className="font-mono text-mango-300 whitespace-pre-line leading-relaxed">{customError.detail}</p>
                    </div>

                    <button 
                      onClick={() => setCustomError(null)}
                      className="w-full bg-white text-slate-900 hover:bg-mango-50 font-bold py-3 rounded-xl transition-all"
                    >
                      Entendido, corregir documento
                    </button>
                 </div>
              </div>
           </div>
        )}

        <div className="p-8 md:p-10">
          {/* Standard System Error (Red) */}
          {customError && customError.type === 'SYSTEM' && (
            <div className="mb-8 p-6 bg-red-50 text-red-700 rounded-2xl flex items-start gap-4 text-sm border-2 border-red-100 shadow-sm animate-pulse">
              <AlertTriangle size={32} className="shrink-0 text-red-600" />
              <div>
                 <p className="font-extrabold text-lg mb-1">{customError.title}</p>
                 <p className="font-medium">{customError.message}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Context Section (Role & Force) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Rol a Asignar</label>
                    {currentUser.role === UserRole.LEADER ? (
                        <div className="flex gap-2">
                            <button type="button" onClick={() => setFormData({...formData, role: UserRole.SUBLEADER})} className={`flex-1 py-3 rounded-xl font-bold text-sm border transition-all ${formData.role === UserRole.SUBLEADER ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'}`}>Sublíder</button>
                            <button type="button" onClick={() => setFormData({...formData, role: UserRole.VOTER})} className={`flex-1 py-3 rounded-xl font-bold text-sm border transition-all ${formData.role === UserRole.VOTER ? 'bg-emerald-500 text-white border-emerald-500 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'}`}>Votante</button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 font-bold text-slate-700 bg-white p-3 rounded-xl border border-slate-200">
                           <UserIcon size={20} className="text-mango-500" />
                           {formData.role === UserRole.LEADER ? 'LÍDER DE FUERZA' : 'VOTANTE'}
                        </div>
                    )}
                </div>

                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Fuerza Política</label>
                    {currentUser.role === UserRole.CANDIDATE ? (
                        <div className="relative">
                            <input 
                              type="text"
                              list="forces"
                              value={formData.force}
                              onChange={(e) => setFormData({...formData, force: e.target.value})}
                              placeholder="Nombre de la Fuerza..."
                              className="w-full pl-4 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-mango-400 outline-none font-bold text-slate-800 placeholder:font-normal placeholder:text-slate-400"
                            />
                            <datalist id="forces">{existingForces.map(f => <option key={f} value={f} />)}</datalist>
                        </div>
                    ) : (
                         <div className="flex items-center gap-3 font-bold text-slate-700 bg-white p-3 rounded-xl border border-slate-200">
                           <Flag size={20} className="text-mango-500" />
                           {currentUser.force}
                        </div>
                    )}
                </div>
            </div>

            <hr className="border-slate-100" />

            {/* Main Form Fields - Reordered */}
            <div>
               <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                 <FileText size={20} className="text-mango-500"/> Información Personal
               </h3>
               
               <div className="space-y-6">
                  {/* 1. DOCUMENTO (Primero) */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Documento de Identidad (Cédula)</label>
                    <div className="relative">
                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input 
                          required type="number" value={formData.document}
                          onChange={(e) => setFormData({...formData, document: e.target.value})}
                          placeholder="Ingrese el número sin puntos"
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-mango-400 outline-none transition-all font-bold text-lg text-slate-800 placeholder:font-medium placeholder:text-slate-400"
                          autoFocus
                        />
                    </div>
                  </div>

                  {/* 2. NOMBRE */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Nombre Completo</label>
                    <div className="relative">
                        <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input 
                          required type="text" value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          placeholder="Ej. Juan Pérez"
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-mango-400 outline-none transition-all font-medium"
                        />
                    </div>
                  </div>

                  {/* 3. CONTACTO & UBICACION */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Celular</label>
                        <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                            type="tel" value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                            placeholder="300 000 0000"
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-mango-400 outline-none transition-all font-medium"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Dirección / Barrio</label>
                        <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                            required type="text" value={formData.address}
                            onChange={(e) => setFormData({...formData, address: e.target.value})}
                            placeholder="Ej. Galán, Calle 50..."
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-mango-400 outline-none transition-all font-medium"
                            />
                        </div>
                    </div>
                  </div>
               </div>
            </div>

            <button type="submit" disabled={loading} className="w-full flex justify-center items-center gap-3 bg-mango-500 hover:bg-mango-600 text-white font-extrabold text-lg py-5 rounded-2xl transition-all shadow-lg shadow-mango-500/30 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 mt-4">
              {loading ? 'Verificando...' : <><Save size={24} /> Guardar Registro</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddContact;