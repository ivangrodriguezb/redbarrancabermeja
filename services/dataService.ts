import { User, UserRole, DashboardStats, Goal } from '../types';
import { supabase } from './supabaseClient';
import { COLORS } from '../constants';

const mapUserFromDB = (dbUser: any): User => ({
    id: dbUser.id,
    name: dbUser.name,
    document: dbUser.document,
    role: dbUser.role as UserRole,
    force: dbUser.force,
    parentId: dbUser.parent_id,
    phone: dbUser.phone,
    address: dbUser.address,
    occupation: dbUser.occupation,
    skills: dbUser.skills || [],
    notes: dbUser.notes,
    avatarUrl: dbUser.avatar_url,
    password: dbUser.password,
    createdAt: dbUser.created_at
});

const mapUserToDB = (user: User) => ({
    name: user.name,
    document: user.document,
    role: user.role,
    force: user.force,
    parent_id: user.parentId,
    phone: user.phone,
    address: user.address,
    occupation: user.occupation,
    skills: user.skills,
    notes: user.notes,
    avatar_url: user.avatarUrl,
    password: user.password,
    created_at: user.createdAt
});

export const DataService = {
  login: async (document: string, password: string): Promise<User | null> => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('document', document)
      .eq('password', password)
      .maybeSingle();

    if (error || !data) return null;
    return mapUserFromDB(data);
  },

  checkUserByDocument: async (document: string): Promise<{ exists: boolean; user?: User; parentName?: string }> => {
    const { data: user } = await supabase
      .from('users')
      .select(`*, parent:parent_id ( name )`)
      .eq('document', document)
      .maybeSingle();

    if (user) {
      return { 
        exists: true, 
        user: mapUserFromDB(user),
        parentName: user.parent?.name || 'Comando Central'
      };
    }
    return { exists: false };
  },

  getUserById: async (id: string): Promise<User | null> => {
     const { data } = await supabase.from('users').select('*').eq('id', id).maybeSingle();
     if(!data) return null;
     return mapUserFromDB(data);
  },

  // NEW: Get all leaders to populate "Move User" dropdown
  getAllLeaders: async (): Promise<User[]> => {
      const { data } = await supabase.from('users')
        .select('*')
        .in('role', ['CANDIDATE', 'LEADER', 'SUBLEADER']);
      return (data || []).map(mapUserFromDB);
  },

  addUser: async (user: User): Promise<void> => {
    const dbUser = mapUserToDB(user);
    const { error } = await supabase.from('users').insert(dbUser);
    if (error) throw new Error(error.message);
  },

  updateUser: async (updatedUser: User): Promise<void> => {
    const dbUser = mapUserToDB(updatedUser);
    // Remove createdAt from update to avoid issues
    delete (dbUser as any).created_at; 
    const { error } = await supabase.from('users').update(dbUser).eq('id', updatedUser.id);
    if (error) throw new Error(error.message);
  },

  deleteUser: async (userId: string): Promise<void> => {
    const { error } = await supabase.from('users').delete().eq('id', userId);
    if (error) throw new Error(error.message);
  },

  getNetworkForUser: async (userId: string): Promise<User[]> => {
    const { data: allUsersData } = await supabase.from('users').select('*');
    const allUsers = (allUsersData || []).map(mapUserFromDB);
    const currentUser = allUsers.find(u => u.id === userId);

    if (!currentUser) return [];

    const getDescendants = (pid: string): string[] => {
        const children = allUsers.filter(u => u.parentId === pid);
        let ids = children.map(c => c.id);
        children.forEach(c => ids = [...ids, ...getDescendants(c.id)]);
        return ids;
    };

    const descendantIds = getDescendants(userId);
    return allUsers.filter(u => descendantIds.includes(u.id));
  },

  getDirectContacts: async (userId: string): Promise<User[]> => {
    const { data } = await supabase.from('users').select('*').eq('parent_id', userId);
    return (data || []).map(mapUserFromDB);
  },

  getForces: async (): Promise<string[]> => {
    const { data } = await supabase.from('users').select('force');
    if (!data) return [];
    const forces = new Set(data.map((u: any) => u.force).filter(Boolean));
    return Array.from(forces) as string[];
  },

  getStats: async (userId: string): Promise<DashboardStats> => {
    const network = await DataService.getNetworkForUser(userId);
    
    // CALCULATE FORCES DATA
    const forceCounts = new Map<string, number>();
    network.forEach(u => {
        const f = u.force || 'Sin Asignar';
        forceCounts.set(f, (forceCounts.get(f) || 0) + 1);
    });

    const byForce = Array.from(forceCounts.entries()).map(([name, value], index) => ({
        name,
        value,
        fill: COLORS[index % COLORS.length]
    })).sort((a,b) => b.value - a.value).slice(0, 5); // Top 5 forces

    // Mock growth better
    const growthData = [
       {day: 'Lun', count: Math.floor(network.length * 0.5)},
       {day: 'Mar', count: Math.floor(network.length * 0.6)},
       {day: 'Mie', count: Math.floor(network.length * 0.7)},
       {day: 'Jue', count: Math.floor(network.length * 0.85)},
       {day: 'Hoy', count: network.length}
    ];

    return {
      totalVoters: network.filter(u => u.role === UserRole.VOTER).length,
      totalLeaders: network.filter(u => u.role === UserRole.LEADER).length,
      totalSubLeaders: network.filter(u => u.role === UserRole.SUBLEADER).length,
      totalNetwork: network.length,
      byForce: byForce, 
      recentGrowth: growthData
    };
  },

  getGoal: async (userId: string): Promise<Goal | undefined> => {
    // Mock impl
    return undefined;
  },
  
  setGoal: async (goal: Goal): Promise<void> => {
      // Empty
  }
};