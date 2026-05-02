import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import { logger } from '../../utils/logger';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, Legend 
} from 'recharts';
import StatCard from '../../components/StatCard';
import Modal from '../../components/Modal';

function defaultMedecinDisponibilites() {
  return [1, 2, 3, 4, 5].map((jour_semaine) => ({
    jour_semaine,
    heure_debut: '09:00',
    heure_fin: '17:00'
  }));
}

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    structures: 0,
    utilisateurs: 0,
    patients: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [users, setUsers] = useState([]);
  const [structures, setStructures] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [formData, setFormData] = useState({
    structure: { nom: '', type: '', adresse: '' },
    user: {
      nom: '',
      prenom: '',
      email: '',
      mot_de_passe: '',
      role: 'medecin',
      structure_id: '',
      disponibilites: defaultMedecinDisponibilites()
    }
  });
  const [medecinDisposEditor, setMedecinDisposEditor] = useState(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileData, setProfileData] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    email: user?.email || '',
    telephone: user?.telephone || '',
    mot_de_passe: ''
  });

  const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899'];

  const isResponsable = user?.role === 'responsable';

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/stats');
      setStats({
        structures: res.data?.structures ?? 0,
        utilisateurs: res.data?.utilisateurs ?? 0,
        patients: res.data?.patients ?? 0
      });
    } catch (err) {
      setError(t('admin.loadStatsError'));
      logger.error(err);
    } finally {
      setLoading(false);
    }
  }, [t]);

  const fetchUsersForChart = useCallback(async () => {
    try {
      const res = await api.get('/utilisateurs');
      const allUsers = res.data || [];
      const distribution = allUsers.reduce((acc, u) => {
        acc[u.role] = (acc[u.role] || 0) + 1;
        return acc;
      }, {});
      const formattedData = Object.keys(distribution).map(role => ({
        name: t(`admin.roles.${role}`),
        value: distribution[role],
        role: role
      }));
      setChartData(formattedData);
    } catch (err) {
      logger.error('Error fetching users for chart:', err);
    }
  }, [t]);

  useEffect(() => {
    fetchStats();
    fetchUsersForChart();
  }, [isResponsable, fetchStats, fetchUsersForChart]);

  const fetchStructures = async () => {
    try {
      const response = await api.get('/structures');
      setStructures(response.data);
    } catch (err) {
      logger.error(t('admin.loadStructuresError'), err);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/utilisateurs');
      setUsers(response.data);
    } catch (err) {
      logger.error(t('admin.loadUsersError'), err);
    }
  };

  const handleCreateStructure = async (e) => {
    e.preventDefault();
    try {
      await api.post('/structures', formData.structure);
      setFormData({ ...formData, structure: { nom: '', type: '', adresse: '' } });
      setActiveModal(null);
      fetchStats();
      alert(t('admin.structureCreated'));
    } catch (err) {
      logger.error('Erreur:', err);
      alert(t('admin.structureCreateError'));
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData.user, structure_id: formData.user.structure_id || user?.structure_id };
      if (payload.role === 'medecin') {
        const rawSlots = Array.isArray(payload.disponibilites) ? payload.disponibilites : [];
        const cleanedSlots = rawSlots
          .map((slot) => ({
            jour_semaine: Number(slot?.jour_semaine),
            heure_debut: String(slot?.heure_debut || '').trim(),
            heure_fin: String(slot?.heure_fin || '').trim()
          }))
          .filter((slot) => slot.jour_semaine && slot.heure_debut && slot.heure_fin);

        if (!cleanedSlots.length) {
          alert(t('admin.disponibilitesHint'));
          return;
        }

        payload.disponibilites = cleanedSlots;
      }
      if (payload.role !== 'medecin') delete payload.disponibilites;
      await api.post('/utilisateurs', payload);
      setFormData({
        ...formData,
        user: {
          nom: '',
          prenom: '',
          email: '',
          mot_de_passe: '',
          role: 'medecin',
          structure_id: '',
          disponibilites: defaultMedecinDisponibilites()
        }
      });
      setActiveModal(null);
      fetchStats();
      fetchUsersForChart();
      alert(t('admin.userCreated'));
    } catch (err) {
      logger.error('Erreur:', err);
      alert(err.response?.data?.message || t('admin.userCreateError'));
    }
  };

  const openMedecinDisposEditor = async (u) => {
    try {
      const res = await api.get(`/utilisateurs/${u.id}/disponibilites`);
      let slots = (res.data || []).map((r) => ({
        jour_semaine: r.jour_semaine,
        heure_debut: String(r.heure_debut || '').slice(0, 5),
        heure_fin: String(r.heure_fin || '').slice(0, 5)
      }));
      if (!slots.length) slots = defaultMedecinDisponibilites();
      setMedecinDisposEditor({ id: u.id, prenom: u.prenom, nom: u.nom, slots });
      setActiveModal('medecin-dispos');
    } catch (err) {
      logger.error(err);
      alert(t('common.error'));
    }
  };

  const handleSaveMedecinDispos = async (e) => {
    e.preventDefault();
    if (!medecinDisposEditor?.slots?.length) {
      alert(t('admin.disponibilitesHint'));
      return;
    }
    try {
      await api.put(`/utilisateurs/${medecinDisposEditor.id}/disponibilites`, {
        disponibilites: medecinDisposEditor.slots
      });
      alert(t('admin.disponibilitesSaved'));
      setActiveModal(null);
      setMedecinDisposEditor(null);
    } catch (err) {
      logger.error(err);
      alert(err.response?.data?.message || t('common.error'));
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      // Nettoyer les données (ne pas envoyer le mdp s'il est vide)
      const dataToSend = { ...profileData };
      if (!dataToSend.mot_de_passe) delete dataToSend.mot_de_passe;

      const res = await api.put('/utilisateurs/me', dataToSend);
      if (res.data?.user) {
        useAuthStore.getState().updateUser(res.data.user);
      }
      alert(t('admin.profileUpdated'));
      setShowProfileForm(false);
    } catch (err) {
      logger.error('Erreur lors de la mise à jour du profil:', err);
      alert(err.response?.data?.message || t('admin.profileUpdateError'));
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            {t('admin.welcome', { name: user?.prenom })}
          </h1>
          <p className="mt-2 text-gray-600">
            {t('admin.subtitle')}
          </p>
        </div>
        <button
          onClick={() => setShowProfileForm(true)}
          className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-semibold shadow-lg shadow-primary-200 transition-all active:scale-95"
        >
          {t('admin.editProfile')}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent shadow-sm"></div>
          <p className="mt-4 text-gray-600 font-medium">{t('common.loading')}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard label={t('admin.stats.structures')} value={stats.structures} icon="🏥" color="blue" />
            <StatCard label={t('admin.stats.users')} value={stats.utilisateurs} icon="👥" color="green" />
            <StatCard label={t('admin.stats.patients')} value={stats.patients} icon="❤️" color="purple" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <span className="w-2 h-7 bg-primary-600 rounded-full"></span>
                  {t('admin.userDistribution')}
                </h2>
                <div className="h-80 w-full flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                      <Tooltip 
                        cursor={{ fill: 'rgba(243, 244, 246, 0.4)' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="w-2 h-7 bg-primary-600 rounded-full"></span>
                {t('admin.quickActions')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {!isResponsable && (
                  <>
                    <button 
                      onClick={() => setActiveModal('structure')}
                      className="group flex flex-col items-center justify-center gap-3 p-6 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white rounded-2xl transition-all duration-300 border border-blue-100 shadow-sm"
                    >
                      <span className="text-2xl group-hover:scale-125 transition-transform duration-300">🏢</span>
                      <span className="font-bold">{t('admin.createStructure')}</span>
                    </button>
                    <button 
                      onClick={() => { fetchStructures(); setFormData({ ...formData, user: { ...formData.user, role: 'responsable', structure_id: '' } }); setActiveModal('user'); }}
                      className="group flex flex-col items-center justify-center gap-3 p-6 bg-green-50 hover:bg-green-600 text-green-700 hover:text-white rounded-2xl transition-all duration-300 border border-green-100 shadow-sm"
                    >
                      <span className="text-2xl group-hover:scale-125 transition-transform duration-300">👤</span>
                      <span className="font-bold">{t('admin.addResponsable', 'Ajouter un responsable')}</span>
                    </button>
                    <button 
                      onClick={() => { fetchUsers(); setActiveModal('users-list'); }}
                      className="group flex flex-col items-center justify-center gap-3 p-6 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white rounded-2xl transition-all duration-300 border border-purple-100 shadow-sm"
                    >
                      <span className="text-2xl group-hover:scale-125 transition-transform duration-300">👥</span>
                      <span className="font-bold">{t('admin.viewResponsables', 'Voir les responsables')}</span>
                    </button>
                  </>
                )}
                {isResponsable && (
                  <>
                    <button 
                      onClick={() => {
                        fetchStructures();
                        setFormData({
                          ...formData,
                          user: {
                            nom: '',
                            prenom: '',
                            email: '',
                            mot_de_passe: '',
                            role: 'medecin',
                            structure_id: '',
                            disponibilites: defaultMedecinDisponibilites()
                          }
                        });
                        setActiveModal('user');
                      }}
                      className="group flex flex-col items-center justify-center gap-3 p-6 bg-green-50 hover:bg-green-600 text-green-700 hover:text-white rounded-2xl transition-all duration-300 border border-green-100 shadow-sm"
                    >
                      <span className="text-2xl group-hover:scale-125 transition-transform duration-300">👤</span>
                      <span className="font-bold">{t('admin.addUser')}</span>
                    </button>
                    <button 
                      onClick={() => { fetchUsers(); setActiveModal('users-list'); }}
                      className="group flex flex-col items-center justify-center gap-3 p-6 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white rounded-2xl transition-all duration-300 border border-purple-100 shadow-sm"
                    >
                      <span className="text-2xl group-hover:scale-125 transition-transform duration-300">👥</span>
                      <span className="font-bold">{t('admin.viewAllUsers')}</span>
                    </button>
                  </>
                )}
                <button 
                  onClick={() => { fetchStructures(); setActiveModal('structures-list'); }}
                  className="group flex flex-col items-center justify-center gap-3 p-6 bg-amber-50 hover:bg-amber-600 text-amber-700 hover:text-white rounded-2xl transition-all duration-300 border border-amber-100 shadow-sm"
                >
                  <span className="text-2xl group-hover:scale-125 transition-transform duration-300">📋</span>
                  <span className="font-bold">{t('admin.listStructures')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Modales Admin Standard */}
          <Modal isOpen={activeModal === 'structure'} onClose={() => setActiveModal(null)} title={t('admin.modal.createStructure')}>
            <form onSubmit={handleCreateStructure} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder={t('admin.placeholders.structureName')} value={formData.structure.nom} onChange={(e) => setFormData({ ...formData, structure: { ...formData.structure, nom: e.target.value } })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" />
                <input type="text" placeholder={t('admin.placeholders.structureType')} value={formData.structure.type} onChange={(e) => setFormData({ ...formData, structure: { ...formData.structure, type: e.target.value } })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" />
              </div>
              <input type="text" placeholder={t('admin.placeholders.structureAddress')} value={formData.structure.adresse} onChange={(e) => setFormData({ ...formData, structure: { ...formData.structure, adresse: e.target.value } })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" />
              <button type="submit" className="w-full bg-primary-600 hover:bg-primary-700 text-white px-6 py-4 rounded-xl font-bold shadow-lg shadow-primary-200 transition-all active:scale-95">{t('common.save')}</button>
            </form>
          </Modal>

          <Modal isOpen={activeModal === 'user'} onClose={() => setActiveModal(null)} title={!isResponsable ? t('admin.addResponsable', 'Ajouter un responsable') : t('admin.modal.addUser')}>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder={t('common.name')} value={formData.user.nom} onChange={(e) => setFormData({ ...formData, user: { ...formData.user, nom: e.target.value } })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500" />
                <input type="text" placeholder={t('common.firstName')} value={formData.user.prenom} onChange={(e) => setFormData({ ...formData, user: { ...formData.user, prenom: e.target.value } })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="email" placeholder={t('auth.email')} value={formData.user.email} onChange={(e) => setFormData({ ...formData, user: { ...formData.user, email: e.target.value } })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500" autoComplete="off" />
                <input type="password" placeholder={t('auth.password')} value={formData.user.mot_de_passe} onChange={(e) => setFormData({ ...formData, user: { ...formData.user, mot_de_passe: e.target.value } })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500" autoComplete="new-password" />
              </div>
              {!isResponsable && (
                <select value={formData.user.structure_id} onChange={(e) => setFormData({ ...formData, user: { ...formData.user, structure_id: e.target.value } })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 bg-white">
                  <option value="">{t('admin.selectStructure', 'Sélectionner la structure')}</option>
                  {structures.map((s) => <option key={s.id} value={s.id}>{s.nom} ({s.type})</option>)}
                </select>
              )}
              <select
                value={formData.user.role}
                onChange={(e) => {
                  const role = e.target.value;
                  setFormData({
                    ...formData,
                    user: {
                      ...formData.user,
                      role,
                      disponibilites:
                        role === 'medecin'
                          ? (formData.user.disponibilites?.length
                              ? formData.user.disponibilites
                              : defaultMedecinDisponibilites())
                          : formData.user.disponibilites
                    }
                  });
                }}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                {!isResponsable ? (
                  <option value="responsable">{t('admin.roles.responsable')}</option>
                ) : (
                  <>
                    <option value="medecin">{t('admin.roles.medecin')}</option>
                    <option value="infirmier">{t('admin.roles.infirmier')}</option>
                    <option value="radiologue">{t('admin.roles.radiologue')}</option>
                    <option value="laborantin">{t('admin.roles.laborantin')}</option>
                    <option value="secretaire">{t('admin.roles.secretaire')}</option>
                  </>
                )}
              </select>
              {isResponsable && formData.user.role === 'medecin' && (
                <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <p className="text-sm font-bold text-gray-800">{t('admin.disponibilitesSection')}</p>
                  <p className="text-xs text-gray-500">{t('admin.disponibilitesHint')}</p>
                  {(formData.user.disponibilites || []).map((row, idx) => (
                    <div key={idx} className="flex flex-wrap items-center gap-2">
                      <select
                        value={row.jour_semaine}
                        onChange={(e) => {
                          const next = [...(formData.user.disponibilites || [])];
                          next[idx] = { ...next[idx], jour_semaine: Number(e.target.value) };
                          setFormData({ ...formData, user: { ...formData.user, disponibilites: next } });
                        }}
                        className="min-w-[8rem] flex-1 rounded-lg border border-gray-200 px-2 py-2 text-sm"
                      >
                        {[1, 2, 3, 4, 5, 6, 7].map((j) => (
                          <option key={j} value={j}>{t(`admin.weekday.${j}`)}</option>
                        ))}
                      </select>
                      <input
                        type="time"
                        value={row.heure_debut}
                        onChange={(e) => {
                          const next = [...(formData.user.disponibilites || [])];
                          next[idx] = { ...next[idx], heure_debut: e.target.value };
                          setFormData({ ...formData, user: { ...formData.user, disponibilites: next } });
                        }}
                        className="w-28 rounded-lg border border-gray-200 px-2 py-2 text-sm"
                      />
                      <span className="text-gray-400">—</span>
                      <input
                        type="time"
                        value={row.heure_fin}
                        onChange={(e) => {
                          const next = [...(formData.user.disponibilites || [])];
                          next[idx] = { ...next[idx], heure_fin: e.target.value };
                          setFormData({ ...formData, user: { ...formData.user, disponibilites: next } });
                        }}
                        className="w-28 rounded-lg border border-gray-200 px-2 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (formData.user.disponibilites || []).filter((_, i) => i !== idx);
                          setFormData({ ...formData, user: { ...formData.user, disponibilites: next } });
                        }}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        {t('admin.removeRow')}
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        user: {
                          ...formData.user,
                          disponibilites: [
                            ...(formData.user.disponibilites || []),
                            { jour_semaine: 1, heure_debut: '09:00', heure_fin: '12:00' }
                          ]
                        }
                      })
                    }
                    className="text-sm font-bold text-primary-600 hover:underline"
                  >
                    + {t('admin.addDisponibiliteRow')}
                  </button>
                </div>
              )}
              <button type="submit" className="w-full bg-primary-600 hover:bg-primary-700 text-white px-6 py-4 rounded-xl font-bold shadow-lg shadow-primary-200 transition-all active:scale-95">{t('common.save')}</button>
            </form>
          </Modal>

          <Modal isOpen={activeModal === 'users-list'} onClose={() => setActiveModal(null)} title={t('admin.usersListTitle', { count: users.length })}>
            <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('admin.table.name')}</th>
                    <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('admin.table.email')}</th>
                    <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('admin.table.role')}</th>
                    {isResponsable && (
                      <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('admin.tableActions')}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">{u.nom} {u.prenom}</td>
                      <td className="px-6 py-4 text-gray-600">{u.email}</td>
                      <td className="px-6 py-4"><span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-tight">{t(`admin.roles.${u.role}`)}</span></td>
                      {isResponsable && (
                        <td className="px-6 py-4">
                          {u.role === 'medecin' ? (
                            <button
                              type="button"
                              onClick={() => openMedecinDisposEditor(u)}
                              className="text-xs font-bold text-primary-600 hover:underline"
                            >
                              {t('admin.editDisponibilites')}
                            </button>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Modal>

          <Modal
            isOpen={activeModal === 'medecin-dispos'}
            onClose={() => {
              setActiveModal(null);
              setMedecinDisposEditor(null);
            }}
            title={
              medecinDisposEditor
                ? t('admin.disponibilitesModalTitle', {
                    prenom: medecinDisposEditor.prenom,
                    nom: medecinDisposEditor.nom
                  })
                : ''
            }
          >
            {medecinDisposEditor && (
              <form onSubmit={handleSaveMedecinDispos} className="space-y-4">
                <p className="text-xs text-gray-500">{t('admin.disponibilitesHint')}</p>
                {medecinDisposEditor.slots.map((row, idx) => (
                  <div key={idx} className="flex flex-wrap items-center gap-2">
                    <select
                      value={row.jour_semaine}
                      onChange={(e) => {
                        const slots = [...medecinDisposEditor.slots];
                        slots[idx] = { ...slots[idx], jour_semaine: Number(e.target.value) };
                        setMedecinDisposEditor({ ...medecinDisposEditor, slots });
                      }}
                      className="min-w-[8rem] flex-1 rounded-lg border border-gray-200 px-2 py-2 text-sm"
                    >
                      {[1, 2, 3, 4, 5, 6, 7].map((j) => (
                        <option key={j} value={j}>{t(`admin.weekday.${j}`)}</option>
                      ))}
                    </select>
                    <input
                      type="time"
                      value={row.heure_debut}
                      onChange={(e) => {
                        const slots = [...medecinDisposEditor.slots];
                        slots[idx] = { ...slots[idx], heure_debut: e.target.value };
                        setMedecinDisposEditor({ ...medecinDisposEditor, slots });
                      }}
                      className="w-28 rounded-lg border border-gray-200 px-2 py-2 text-sm"
                    />
                    <span className="text-gray-400">—</span>
                    <input
                      type="time"
                      value={row.heure_fin}
                      onChange={(e) => {
                        const slots = [...medecinDisposEditor.slots];
                        slots[idx] = { ...slots[idx], heure_fin: e.target.value };
                        setMedecinDisposEditor({ ...medecinDisposEditor, slots });
                      }}
                      className="w-28 rounded-lg border border-gray-200 px-2 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const slots = medecinDisposEditor.slots.filter((_, i) => i !== idx);
                        setMedecinDisposEditor({ ...medecinDisposEditor, slots });
                      }}
                      className="text-xs font-bold text-red-600 hover:underline"
                    >
                      {t('admin.removeRow')}
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setMedecinDisposEditor({
                      ...medecinDisposEditor,
                      slots: [
                        ...medecinDisposEditor.slots,
                        { jour_semaine: 1, heure_debut: '09:00', heure_fin: '12:00' }
                      ]
                    })
                  }
                  className="text-sm font-bold text-primary-600 hover:underline"
                >
                  + {t('admin.addDisponibiliteRow')}
                </button>
                <button type="submit" className="w-full bg-primary-600 hover:bg-primary-700 text-white px-6 py-4 rounded-xl font-bold shadow-lg shadow-primary-200 transition-all active:scale-95">
                  {t('common.save')}
                </button>
              </form>
            )}
          </Modal>

          <Modal isOpen={activeModal === 'structures-list'} onClose={() => setActiveModal(null)} title={t('admin.structuresListTitle', { count: structures.length })}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {structures.map((s, idx) => (
                <div key={idx} className="p-5 border border-gray-100 rounded-2xl flex items-center justify-between group">
                  <div>
                    <p className="font-bold text-gray-900 text-lg">{s.nom}</p>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      {s.type} • {s.adresse}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Modal>
        </>
      )}

      {/* Modal de modification du profil */}
      <Modal isOpen={showProfileForm} onClose={() => setShowProfileForm(false)} title={t('admin.profileModal.title')}>
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-500 uppercase tracking-wide ml-1">{t('common.name')}</label>
            <input type="text" value={profileData.nom} onChange={(e) => setProfileData({ ...profileData, nom: e.target.value })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 transition-all font-medium" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-500 uppercase tracking-wide ml-1">{t('common.firstName')}</label>
            <input type="text" value={profileData.prenom} onChange={(e) => setProfileData({ ...profileData, prenom: e.target.value })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 transition-all font-medium" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-500 uppercase tracking-wide ml-1">{t('common.phone')}</label>
            <input type="text" value={profileData.telephone} onChange={(e) => setProfileData({ ...profileData, telephone: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 transition-all font-medium" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-500 uppercase tracking-wide ml-1">{t('auth.email')}</label>
            <input type="email" value={profileData.email} onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 transition-all font-medium" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-500 uppercase tracking-wide ml-1">{t('auth.newPassword')} (Optionnel)</label>
            <input type="password" placeholder="Laisser vide pour ne pas modifier" value={profileData.mot_de_passe} onChange={(e) => setProfileData({ ...profileData, mot_de_passe: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 transition-all font-medium" autoComplete="new-password" />
          </div>
          <button type="submit" className="w-full bg-primary-600 hover:bg-primary-700 text-white px-6 py-4 rounded-xl font-bold shadow-lg shadow-primary-200 transition-all active:scale-95">
            {t('common.save')}
          </button>
        </form>
      </Modal>
    </div>
  );
}
