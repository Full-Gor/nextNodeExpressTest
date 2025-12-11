'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useStore } from '@/store/useStore';
import { User, Trash2, Shield, ShieldOff, Key } from 'lucide-react';

interface UserData {
  id: number;
  username: string;
  role: string;
  created_at: string;
}

export default function AdminUsersPage() {
  const { showNotification, user: currentUser } = useStore();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRoleChange = async (userId: number, newRole: string) => {
    try {
      await api.updateUserRole(userId, newRole);
      showNotification('success', 'Rôle modifié');
      fetchData();
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  const handleDelete = async (userId: number) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    try {
      await api.deleteUser(userId);
      showNotification('success', 'Utilisateur supprimé');
      fetchData();
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  const handleResetPassword = async (userId: number) => {
    const newPassword = prompt('Nouveau mot de passe (min. 4 caractères):');
    if (!newPassword) return;
    if (newPassword.length < 4) {
      showNotification('error', 'Le mot de passe doit faire au moins 4 caractères');
      return;
    }
    try {
      await api.resetUserPassword(userId, newPassword);
      showNotification('success', 'Mot de passe réinitialisé');
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-8">Gestion des utilisateurs</h1>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Utilisateur</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rôle</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inscrit le</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary-100 p-2 rounded-full">
                      <User className="text-primary-600" size={20} />
                    </div>
                    <span className="font-medium text-gray-800">{user.username}</span>
                    {user.id === currentUser?.id && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Vous</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {user.role === 'admin' ? 'Admin' : 'Utilisateur'}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600">
                  {new Date(user.created_at).toLocaleDateString('fr-FR')}
                </td>
                <td className="px-6 py-4 text-right">
                  {user.id !== currentUser?.id && (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleRoleChange(user.id, user.role === 'admin' ? 'user' : 'admin')}
                        className={`p-2 rounded transition ${
                          user.role === 'admin'
                            ? 'text-orange-600 hover:bg-orange-50'
                            : 'text-purple-600 hover:bg-purple-50'
                        }`}
                        title={user.role === 'admin' ? 'Rétrograder en utilisateur' : 'Promouvoir admin'}
                      >
                        {user.role === 'admin' ? <ShieldOff size={18} /> : <Shield size={18} />}
                      </button>
                      <button
                        onClick={() => handleResetPassword(user.id)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                        title="Réinitialiser le mot de passe"
                      >
                        <Key size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                        title="Supprimer l'utilisateur"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
