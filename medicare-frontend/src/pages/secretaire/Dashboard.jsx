import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import { getMinDateTimeLocalWithAdvanceHours, getDefaultDateRange } from '../../utils/dateUtils';

const RDV_MIN_ADVANCE_HOURS = 12;
import { logger } from '../../utils/logger';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import StatCard from '../../components/StatCard';
import Modal from '../../components/Modal';

export default function SecretaireDashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [data, setData] = useState({
    rendezVous: [],
    paiements: [],
    patients: [],
    patientsPourRdv: [],
    notifications: [],
    medecins: [],
    structures: []
  });
  const [loading, setLoading] = useState(true);
  const [_error, setError] = useState(null);
  const [activeModal, setActiveModal] = useState(null);

  // Form states
  const [rdvForm, setRdvForm] = useState({
    patient_id: '',
    medecin_id: '',
    structure_id: '',
    date_heure: '',
    motif: ''
  });
  const [paiementForm, setPaiementForm] = useState({
    patient_id: '',
    structure_id: user?.structure_id || '',
    montant: '',
    mode_paiement: ''
  });

  const [medecinDisponibilites, setMedecinDisponibilites] = useState([]);

  const [patientForm, setPatientForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    mot_de_passe: '',
    telephone: '',
    role: 'patient',
    date_naissance: '',
    genre: '',
    adresse: '',
    telephone_urgence: ''
  });

  const defaultRange = getDefaultDateRange();
  const [filterDateDebut, setFilterDateDebut] = useState(defaultRange.dateDebut);
  const [filterDateFin, setFilterDateFin] = useState(defaultRange.dateFin);

  const isDateInRange = (dateStr, dateDebut, dateFin) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    const deb = new Date(dateDebut + 'T00:00:00');
    const fin = new Date(dateFin + 'T23:59:59');
    return d >= deb && d <= fin;
  };
  const rdvFiltered = data.rendezVous.filter(r => isDateInRange(r.date_heure, filterDateDebut, filterDateFin));
  const paiementsFiltered = data.paiements.filter(p => isDateInRange(p.date_paiement, filterDateDebut, filterDateFin));
  const chartDataFiltered = useMemo(() => {
    const methods = paiementsFiltered.reduce((acc, p) => {
      const m = p.mode_paiement || 'Autre';
      acc[m] = (acc[m] || 0) + 1;
      return acc;
    }, {});
    return Object.keys(methods).map(m => ({ name: m.toUpperCase(), count: methods[m] }));
  }, [paiementsFiltered]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  useEffect(() => {
    fetchSecretaireData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!rdvForm.medecin_id) {
      setMedecinDisponibilites([]);
      return;
    }
    api
      .get(`/utilisateurs/${rdvForm.medecin_id}/disponibilites`)
      .then((res) => setMedecinDisponibilites(res.data || []))
      .catch(() => setMedecinDisponibilites([]));
  }, [rdvForm.medecin_id]);

  const fetchSecretaireData = async () => {
    try {
      setLoading(true);
      const [rendezVous, paiements, patients, patientsPourRdv, notifications, medecins, structures] = await Promise.all([
        api.get('/rendez-vous').catch(() => ({ data: [] })),
        api.get('/paiements').catch(() => ({ data: [] })),
        api.get('/patients').catch(() => ({ data: [] })),
        api.get('/patients?avec_rdv_dans_structure=1').catch(() => ({ data: [] })),
        api.get('/notifications').catch(() => ({ data: [] })),
        api.get('/utilisateurs/by-role?role=medecin').catch(() => ({ data: [] })),
        api.get('/structures').catch(() => ({ data: [] }))
      ]);

      setData({
        rendezVous: (rendezVous.data || []),
        paiements: (paiements.data || []),
        patients: (patients.data || []),
        patientsPourRdv: patientsPourRdv.data || [],
        notifications: (notifications.data || []),
        medecins: medecins.data || [],
        structures: structures.data || []
      });


      

    } catch (err) {
      setError(t('common.error'));
      logger.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRendezVous = async (e) => {
    e.preventDefault();
    if (!rdvForm.structure_id) {
      alert(t('secretaire.selectDoctorError'));
      return;
    }
    try {
      await api.post('/rendez-vous', rdvForm);
      setRdvForm({ patient_id: '', medecin_id: '', structure_id: '', date_heure: getMinDateTimeLocalWithAdvanceHours(RDV_MIN_ADVANCE_HOURS), motif: '' });
      setActiveModal(null);
      fetchSecretaireData();
      alert(t('secretaire.createRDVSuccess'));
    } catch (err) {
      alert(err.response?.data?.message || t('common.error'));
      logger.error(err);
    }
  };

  const handleCancelRDV = async (rdvId) => {
    if (!confirm(t('secretaire.cancelRDVConfirm'))) return;
    try {
      await api.patch(`/rendez-vous/${rdvId}/statut`, { statut: 'annule' });
      fetchSecretaireData();
      alert(t('secretaire.cancelSuccess'));
    } catch (err) {
      alert(t('secretaire.cancelError'));
      logger.error(err);
    }
  };

  const handleEnregistrerPaiement = async (e) => {
    e.preventDefault();
    try {
      await api.post('/paiements', { ...paiementForm, structure_id: user?.structure_id });
      setPaiementForm({ patient_id: '', structure_id: user?.structure_id || '', montant: '', mode_paiement: '' });
      setActiveModal(null);
      fetchSecretaireData();
      alert(t('common.success'));
    } catch (err) { alert(t('common.error')); logger.error(err); }
  };

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    try {
      const { date_naissance, genre, adresse, telephone_urgence, ...userFields } = patientForm;
      const userRes = await api.post('/auth/register', { ...userFields, structure_id: user?.structure_id });
      await api.post('/patients', {
        utilisateur_id: userRes.data.user.id,
        structure_id: user?.structure_id,
        date_naissance: date_naissance || null,
        genre: genre || null,
        adresse: adresse || null,
        telephone_urgence: telephone_urgence || null
      });
      setPatientForm({ nom: '', prenom: '', email: '', mot_de_passe: '', telephone: '', role: 'patient', date_naissance: '', genre: '', adresse: '', telephone_urgence: '' });
      setActiveModal(null);
      fetchSecretaireData();
      alert(t('secretaire.createPatientSuccess'));
    } catch (err) { alert(t('secretaire.createPatientError')); logger.error(err); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">
            {t('secretaire.title')}
          </h1>
          <p className="mt-1 text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">{t('secretaire.subtitle')}{user?.structure || 'MediCare Santé'}</p>
        </div>
        <div className="flex gap-3">
           <button onClick={() => { setRdvForm(prev => ({ ...prev, date_heure: getMinDateTimeLocalWithAdvanceHours(RDV_MIN_ADVANCE_HOURS), medecin_id: '', patient_id: '', structure_id: '' })); setMedecinDisponibilites([]); setActiveModal('rdv'); }} className="px-8 py-4 bg-slate-900 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform flex items-center gap-2 shadow-xl shadow-slate-200">
             {t('secretaire.scheduleAppt')}
           </button>
           <button onClick={() => setActiveModal('patient')} className="px-8 py-4 bg-blue-600 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform flex items-center gap-2 shadow-xl shadow-blue-200">
             {t('secretaire.patient')}
           </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('common.filterByPeriod', 'Filtrer par période')}</span>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-600">{t('common.from', 'Du')}</label>
              <input type="date" value={filterDateDebut} onChange={(e) => setFilterDateDebut(e.target.value)} className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-sm" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-600">{t('common.to', 'Au')}</label>
              <input type="date" value={filterDateFin} onChange={(e) => setFilterDateFin(e.target.value)} className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-sm" />
            </div>
            <button type="button" onClick={() => { const r = getDefaultDateRange(); setFilterDateDebut(r.dateDebut); setFilterDateFin(r.dateFin); }} className="text-xs font-black text-slate-500 hover:text-slate-700 uppercase tracking-widest">
              {t('common.reset', 'Réinitialiser')}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: t('secretaire.appointments'), value: rdvFiltered.length, color: 'blue', icon: '🗓️' },
              { label: t('secretaire.payments'), value: paiementsFiltered.length, color: 'green', icon: '💵' },
              { label: t('secretaire.patients'), value: data.patients.length, color: 'indigo', icon: '👥' },
              { label: t('secretaire.pending'), value: rdvFiltered.filter(r => r.statut === 'confirme').length, color: 'amber', icon: '⏳' }
            ].map((stat, i) => (
              <StatCard key={i} label={stat.label} value={stat.value} color={stat.color} icon={stat.icon} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">
               <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-10">
                 <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                   <span className="w-2 h-7 bg-blue-600 rounded-full"></span>
                   {t('secretaire.consultations')}
                 </h2>
                 <div className="space-y-4">
                   {rdvFiltered.length > 0 ? rdvFiltered.slice(0, 10).map((rdv, idx) => (
                     <div key={idx} className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:border-blue-200 transition-all group">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center font-black text-slate-400 text-xs">{(rdv.patient?.utilisateur?.nom?.[0] || '?').toUpperCase()}</div>
                           <div>
                             <p className="font-black text-slate-900 text-lg uppercase">{rdv.patient?.utilisateur ? `${rdv.patient.utilisateur.prenom} ${rdv.patient.utilisateur.nom}` : `Patient #${rdv.patient_id}`}</p>
                             <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Dr. {rdv.medecin?.nom || 'Non assigné'} • {new Date(rdv.date_heure).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                           </div>
                        </div>
                         <div className="flex items-center gap-4">
                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${rdv.statut === 'confirme' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {rdv.statut}
                            </span>
                            {rdv.statut === 'confirme' && (
                              <button onClick={() => handleCancelRDV(rdv.id)} className="p-2 hover:bg-red-50 text-red-400 rounded-lg transition-colors" title={t('common.cancel')}>
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                 </svg>
                              </button>
                            )}
                         </div>
                     </div>
                   )) : <p className="text-center py-10 font-black text-slate-300 uppercase text-xs italic">{t('secretaire.noAppointments', 'Aucun rendez-vous planifié')}</p>}
                 </div>
               </div>

               <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-10">
                 <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                   <span className="w-2 h-7 bg-emerald-500 rounded-full"></span>
                   {t('secretaire.paymentAnalytics', 'Analytique des Paiements')}
                 </h2>
                 <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartDataFiltered}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 900, fontSize: 10 }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 900, fontSize: 10 }} />
                        <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey="count" radius={[10, 10, 0, 0]} barSize={50}>
                          {chartDataFiltered.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                 </div>
               </div>
            </div>

            <div className="space-y-10">
               <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl">
                 <h2 className="text-xl font-black mb-8 italic">{t('secretaire.quickActions', 'Actions Rapides')}</h2>
                 <div className="space-y-4">
                   <button onClick={() => setActiveModal('paiement')} className="w-full flex items-center justify-between p-6 bg-white/5 border border-white/10 rounded-[2rem] hover:bg-white hover:text-slate-900 transition-all group">
                     <span className="font-black uppercase text-xs tracking-[0.2em]">{t('secretaire.receivePayment', 'Encaisser')}</span>
                     <span className="text-xl group-hover:scale-125 transition-transform">💳</span>
                   </button>
                   <button onClick={() => setActiveModal('sms')} className="w-full flex items-center justify-between p-6 bg-white/5 border border-white/10 rounded-[2rem] hover:bg-white hover:text-slate-900 transition-all group">
                     <span className="font-black uppercase text-xs tracking-[0.2em]">{t('secretaire.patientReminder', 'Rappel Patient')}</span>
                     <span className="text-xl group-hover:scale-125 transition-transform">📱</span>
                   </button>
                 </div>
               </div>

               <div className="bg-white rounded-[3rem] border-2 border-slate-50 p-10">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{t('secretaire.dailyTotal', 'Total Journalier')}</h3>
                  <p className="text-5xl font-black text-slate-900 tracking-tighter">
                    {paiementsFiltered.reduce((sum, p) => sum + parseFloat(p.montant || 0), 0).toFixed(0)}
                    <span className="text-sm font-bold text-slate-300 ml-2">MRU</span>
                  </p>
                  <div className="mt-8 space-y-3">
                    {paiementsFiltered.slice(0, 3).map((p, i) => (
                      <div key={i} className="flex justify-between items-center text-xs font-bold border-b border-slate-50 pb-2">
                        <span className="text-slate-400 uppercase">#{p.id}</span>
                        <span className="text-emerald-500">+{p.montant}</span>
                      </div>
                    ))}
                  </div>
               </div>
            </div>
          </div>

          {/* Modal Implementation (Condensed for space) */}
          <Modal isOpen={activeModal === 'rdv'} onClose={() => setActiveModal(null)} title={t('secretaire.modals.rdv', 'NOUVEAU RENDEZ-VOUS')} maxWidth="max-w-2xl">
             <form onSubmit={handleCreateRendezVous} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('common.patient', 'Patient')}</label>
                    <p className="text-[10px] text-slate-500 font-bold ml-4 mb-1">{t('secretaire.rdvPatientListHint')}</p>
                    <select required value={rdvForm.patient_id} onChange={(e) => setRdvForm({...rdvForm, patient_id: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold">
                      <option value="">{data.patientsPourRdv.length ? t('common.select', 'Sélectionner') : t('secretaire.rdvPatientListEmpty')}</option>
                      {data.patientsPourRdv.map(p => (<option key={p.id} value={p.id}>{p.utilisateur ? `${p.utilisateur.prenom} ${p.utilisateur.nom}` : `#${p.id}`}</option>))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('common.doctor', 'Médecin')}</label>
                    <select required value={rdvForm.medecin_id} onChange={(e) => {
                      const med = data.medecins.find(m => String(m.id) === e.target.value);
                      setRdvForm({
                        ...rdvForm,
                        medecin_id: e.target.value,
                        structure_id: med ? med.structure_id : '',
                        date_heure: getMinDateTimeLocalWithAdvanceHours(RDV_MIN_ADVANCE_HOURS)
                      });
                    }} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold">
                      <option value="">{t('common.select', 'Sélectionner')}</option>
                      {data.medecins.map(m => (<option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>))}
                    </select>
                  </div>
                </div>
                {rdvForm.medecin_id && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('secretaire.doctorWeeklyAvailability')}</p>
                    {medecinDisponibilites.length === 0 ? (
                      <p className="text-xs font-bold text-amber-700">{t('secretaire.noDoctorAvailability')}</p>
                    ) : (
                      <ul className="text-xs font-bold text-slate-600 space-y-1">
                        {medecinDisponibilites.map((d, i) => (
                          <li key={i}>
                            {t(`admin.weekday.${d.jour_semaine}`)} — {String(d.heure_debut).slice(0, 5)} – {String(d.heure_fin).slice(0, 5)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('secretaire.dateAndTime', 'Date et Heure')}</label>
                  <p className="text-[10px] text-slate-500 font-bold ml-4">{t('patientDashboard.rdvMinAdvanceHint')}</p>
                  <input
                    type="datetime-local"
                    required
                    min={getMinDateTimeLocalWithAdvanceHours(RDV_MIN_ADVANCE_HOURS)}
                    value={rdvForm.date_heure}
                    onChange={(e) => setRdvForm({ ...rdvForm, date_heure: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold"
                  />
                </div>
                <button type="submit" className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black uppercase text-[10px] tracking-[0.3em] shadow-2xl transition-all active:scale-95">{t('secretaire.confirmRDV', 'Confirmer le RDV')}</button>
             </form>
          </Modal>

          <Modal isOpen={activeModal === 'paiement'} onClose={() => setActiveModal(null)} title={t('secretaire.modals.paiement', 'ENCAISSEMENT')} maxWidth="max-w-2xl">
             <form onSubmit={handleEnregistrerPaiement} className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('common.patient', 'Patient')}</label>
                  <select required value={paiementForm.patient_id} onChange={(e) => setPaiementForm({...paiementForm, patient_id: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold">
                    <option value="">{t('common.select', 'Sélectionner')}</option>
                    {data.patients.map(p => (<option key={p.id} value={p.id}>{p.utilisateur ? `${p.utilisateur.prenom} ${p.utilisateur.nom}` : `#${p.id}`}</option>))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('secretaire.amount', 'Montant')} (MRU)</label>
                    <input type="number" step="0.01" required value={paiementForm.montant} onChange={(e) => setPaiementForm({...paiementForm, montant: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('secretaire.mode', 'Mode')}</label>
                    <select required value={paiementForm.mode_paiement} onChange={(e) => setPaiementForm({...paiementForm, mode_paiement: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold">
                      <option value="">{t('common.select', 'Choisir')}</option>
                      <option value="especes">ESPECÈS</option>
                      <option value="bankily">BANKILY</option>
                      <option value="masrvi">MASRVI</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="w-full bg-emerald-600 text-white py-6 rounded-[2rem] font-black uppercase text-[10px] tracking-[0.3em] shadow-2xl transition-all">{t('secretaire.validateTransaction', 'Valider la Transaction')}</button>
             </form>
          </Modal>

          <Modal isOpen={activeModal === 'patient'} onClose={() => setActiveModal(null)} title={t('secretaire.modals.patient', 'NOUVEAU PATIENT')} maxWidth="max-w-2xl">
             <form onSubmit={handleCreatePatient} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('common.firstName', 'Prénom')}</label>
                    <input type="text" required value={patientForm.prenom} onChange={(e) => setPatientForm({...patientForm, prenom: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('common.name', 'Nom')}</label>
                    <input type="text" required value={patientForm.nom} onChange={(e) => setPatientForm({...patientForm, nom: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('auth.email', 'Email')}</label>
                  <input type="email" required value={patientForm.email} onChange={(e) => setPatientForm({...patientForm, email: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('common.phone', 'Téléphone')}</label>
                    <input type="text" required value={patientForm.telephone} onChange={(e) => setPatientForm({...patientForm, telephone: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('auth.password', 'Mot de passe provisoire')}</label>
                    <input type="password" required value={patientForm.mot_de_passe} onChange={(e) => setPatientForm({...patientForm, mot_de_passe: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('common.birthDate', 'Date de naissance')}</label>
                    <input type="date" value={patientForm.date_naissance} onChange={(e) => setPatientForm({...patientForm, date_naissance: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('common.gender', 'Sexe')}</label>
                    <select value={patientForm.genre} onChange={(e) => setPatientForm({...patientForm, genre: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold">
                      <option value="">—</option>
                      <option value="M">M</option>
                      <option value="F">F</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('patient.address', 'Adresse')}</label>
                  <input type="text" value={patientForm.adresse} onChange={(e) => setPatientForm({...patientForm, adresse: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('patient.emergencyPhone', 'Tél. urgence')}</label>
                  <input type="text" value={patientForm.telephone_urgence} onChange={(e) => setPatientForm({...patientForm, telephone_urgence: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-6 rounded-[2rem] font-black uppercase text-[10px] tracking-[0.3em] shadow-2xl transition-all">{t('secretaire.saveNewPatient', 'Enregistrer le Nouveau Patient')}</button>
             </form>
          </Modal>
        </>
      )}
    </div>
  );
}
