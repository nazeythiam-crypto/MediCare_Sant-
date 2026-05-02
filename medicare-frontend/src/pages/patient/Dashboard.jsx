import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import { getMinDateTimeLocalWithAdvanceHours } from '../../utils/dateUtils';

const RDV_MIN_ADVANCE_HOURS = 12;
import { logger } from '../../utils/logger';
import { LineChart, Line, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';

export default function PatientDashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [data, setData] = useState({
    rendezVous: [],
    constantes: [],
    imageries: [],
    analyses: [],
    paiements: [],
    consultations: [],
    dossiers: [],
    medecins: [],
    structures: []
  });
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  const [selectedStructureId, setSelectedStructureId] = useState('');
  const [selectedImagerie, setSelectedImagerie] = useState(null);
  const [printData, setPrintData] = useState(null);
  const [patientProfile, setPatientProfile] = useState(null);
  
  const [appointmentForm, setAppointmentForm] = useState({ medecin_id: '', date_heure: '', motif: '' });
  const [medecinDisponibilites, setMedecinDisponibilites] = useState([]);

  useEffect(() => {
    if (!appointmentForm.medecin_id) {
      setMedecinDisponibilites([]);
      return;
    }
    api
      .get(`/utilisateurs/${appointmentForm.medecin_id}/disponibilites`)
      .then((res) => setMedecinDisponibilites(res.data || []))
      .catch(() => setMedecinDisponibilites([]));
  }, [appointmentForm.medecin_id]);
  const [profileForm, setProfileForm] = useState({
    prenom: '', nom: '', email: '', telephone: '', date_naissance: '', genre: '',
    adresse: '', telephone_urgence: '', origine_geographique: '', religion: ''
  });

  useEffect(() => {
    fetchPatientData();
    if (user) {
      setProfileForm(prev => ({
        ...prev, prenom: user.prenom || '', nom: user.nom || '', email: user.email || '', telephone: user.telephone || ''
      }));
    }
  }, [user]);

  const fetchPatientData = async () => {
    try {
      setLoading(true);
      const patientRes = await api.get('/patients');
      const profile = (patientRes.data || [])[0];
      setPatientProfile(profile);
      if (profile) {
        setProfileForm(prev => ({
          ...prev, prenom: profile.utilisateur?.prenom || prev.prenom, nom: profile.utilisateur?.nom || prev.nom,
          email: profile.utilisateur?.email || prev.email, telephone: profile.utilisateur?.telephone || prev.telephone,
          date_naissance: profile.date_naissance || '', genre: profile.genre || '', adresse: profile.adresse || '',
          telephone_urgence: profile.telephone_urgence || '', origine_geographique: profile.origine_geographique || '', religion: profile.religion || ''
        }));
        
        const patientId = profile.id;
        const [rdvRes, constantesRes, imagerieRes, analyseRes, paiementsRes, consultRes, dossiersRes, medecinsRes, structuresRes] = await Promise.all([
          api.get('/rendez-vous').catch(() => ({ data: [] })),
          api.get('/constantes').catch(() => ({ data: [] })),
          api.get('/imageries').catch(() => ({ data: [] })),
          api.get('/analyses').catch(() => ({ data: [] })),
          api.get('/paiements').catch(() => ({ data: [] })),
          api.get('/consultations').catch(() => ({ data: [] })),
          api.get('/dossiers-medicaux').catch(() => ({ data: [] })),
          api.get('/utilisateurs/by-role?role=medecin').catch(() => ({ data: [] })),
          api.get('/structures').catch(() => ({ data: [] }))
        ]);
        
        setData({
          rendezVous: (rdvRes.data || []).filter(r => r.patient_id === patientId),
          constantes: (constantesRes.data || []).filter(c => c.patient_id === patientId),
          imageries: (imagerieRes.data || []).filter(i => i.patient_id === patientId),
          analyses: (analyseRes.data || []).filter(a => a.patient_id === patientId),
          paiements: (paiementsRes.data || []).filter(p => p.patient_id === patientId),
          consultations: (consultRes.data || []).filter(c => {
             const rdv = (rdvRes.data || []).find(r => r.id === c.rendez_vous_id);
             return rdv?.patient_id === patientId;
          }),
          dossiers: (dossiersRes.data || []).filter(d => d.patient_id === patientId),
          medecins: medecinsRes.data || [],
          structures: structuresRes.data || []
        });
      }
    } catch (err) {
      logger && logger.error && logger.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!patientProfile) return;
    try {
      await api.post('/rendez-vous', { ...appointmentForm, structure_id: selectedStructureId, patient_id: patientProfile.id });
      setAppointmentForm({ medecin_id: '', date_heure: '', motif: '' });
      setSelectedStructureId('');
      setActiveModal(null);
      fetchPatientData();
      alert(t('patientDashboard.bookingSuccess'));
    } catch (err) { 
      logger && logger.error && logger.error(err);
      alert(err.response?.data?.message || t('common.error')); 
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const { prenom, nom, email, telephone, date_naissance, genre, adresse, telephone_urgence, origine_geographique, religion } = profileForm;
      const userRes = await api.put('/utilisateurs/me', { prenom, nom, email, telephone });
      if (userRes?.data?.user) useAuthStore.getState().updateUser(userRes.data.user);
      await api.put('/patients/me', { date_naissance, genre, adresse, telephone_urgence, origine_geographique, religion });
      setActiveModal(null);
      fetchPatientData();
      alert(t('common.updateSuccess'));
    } catch (err) { 
      logger && logger.error && logger.error(err);
      alert(t('common.error')); 
    }
  };

  const handleCancelRDV = async (rdvId) => {
    if (!confirm(t('patientDashboard.cancelRDVConfirm'))) return;
    try {
      await api.patch(`/rendez-vous/${rdvId}/statut`, { statut: 'annule' });
      fetchPatientData();
      alert(t('patientDashboard.cancelSuccess'));
    } catch (err) { 
      logger.error(err);
      alert(t('common.error')); 
    }
  };

  const handlePrint = (consult) => {
    setPrintData({ consult, patient: { utilisateur: user, id: patientProfile?.id } });
    setTimeout(() => window.print(), 500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            {t('patientDashboard.title')}, {user?.prenom}
          </h1>
          <p className="mt-2 text-slate-500 font-medium">{t('patientDashboard.subtitle')}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setAppointmentForm(prev => ({ ...prev, date_heure: getMinDateTimeLocalWithAdvanceHours(RDV_MIN_ADVANCE_HOURS), medecin_id: '' })); setSelectedStructureId(''); setMedecinDisponibilites([]); setActiveModal('booking'); }} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black shadow-xl shadow-blue-100 transition-all active:scale-95 flex items-center gap-2">
            {t('patientDashboard.newAppt')}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 no-print">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-4 text-slate-600 font-bold">{t('common.loading')}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 no-print">
             <StatCard label={t('patientDashboard.appointments')} value={data.rendezVous.length} color="blue" />
             <StatCard label={t('patientDashboard.analyses')} value={data.analyses.length} color="green" />
             <StatCard label={t('patientDashboard.imaging')} value={data.imageries.length} color="amber" />
             <StatCard label={t('patientDashboard.payments')} value={data.paiements.length} color="purple" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 no-print">
             <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
                   <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
                     <span className="w-2 h-7 bg-blue-600 rounded-full"></span>
                     {t('patientDashboard.consultations')}
                   </h2>
                   <div className="space-y-4">
                      {data.consultations.length > 0 ? data.consultations.map((c, idx) => (
                        <div key={idx} className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:border-blue-200 transition-all group">
                           <div className="flex justify-between items-start mb-4">
                              <div>
                                 <p className="font-black text-slate-900 text-lg uppercase tracking-tight">{c.diagnostic || t('common.na')}</p>
                                 <p className="text-xs text-slate-400 font-bold">{new Date(c.date_consultation).toLocaleDateString()} • #{c.id}</p>
                              </div>
                              {c.ordonnance && (
                                <button onClick={() => handlePrint(c)} className="px-4 py-2 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform flex items-center gap-2">
                                  <span>🖨️</span> {t('patientDashboard.prescription')}
                                </button>
                              )}
                           </div>
                           <p className="text-sm text-slate-500 font-bold italic leading-relaxed">"{c.observations || t('common.na')}"</p>
                        </div>
                      )) : <p className="text-center py-10 font-bold text-slate-300 uppercase italic text-xs">{t('patientDashboard.noConsultations')}</p>}
                   </div>
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
                   <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
                     <span className="w-2 h-7 bg-amber-500 rounded-full"></span>
                     {t('patientDashboard.appointments')}
                   </h2>
                   <div className="space-y-4">
                      {data.rendezVous.length > 0 ? data.rendezVous.map((rdv, idx) => (
                        <div key={idx} className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:border-blue-200 transition-all group">
                           <div className="flex items-center gap-5">
                              <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center font-black text-slate-400 text-xs">{(rdv.medecin?.nom?.[0] || 'D').toUpperCase()}</div>
                              <div>
                                 <p className="font-black text-slate-900 text-lg uppercase tracking-tight">Dr. {rdv.medecin?.prenom} {rdv.medecin?.nom}</p>
                                 <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">{new Date(rdv.date_heure).toLocaleString()}</p>
                              </div>
                           </div>
                           <div className="flex items-center gap-4">
                              <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${rdv.statut === 'confirme' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {rdv.statut}
                              </span>
                              {rdv.statut === 'confirme' && (
                                <button onClick={() => handleCancelRDV(rdv.id)} className="p-2 hover:bg-red-50 text-red-400 rounded-lg transition-colors" title={t('common.cancel')}>
                                   ✕
                                </button>
                              )}
                           </div>
                        </div>
                      )) : <p className="text-center py-10 font-bold text-slate-300 uppercase italic text-xs">{t('patient.noAppointments')}</p>}
                   </div>
                </div>
                
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
                   <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
                     <span className="w-2 h-7 bg-green-600 rounded-full"></span>
                     {t('patientDashboard.healthCharts')}
                   </h2>
                   <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                         <LineChart data={data.constantes.slice(-10)}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <Tooltip contentStyle={{borderRadius: '15px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                            <Line type="monotone" dataKey="temperature" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} name="Temp (°C)" />
                            <Line type="monotone" dataKey="frequence_cardiaque" stroke="#ef4444" strokeWidth={3} dot={{r: 4}} name="FC (bpm)" />
                         </LineChart>
                      </ResponsiveContainer>
                   </div>
                </div>
             </div>

             <div className="space-y-8">
                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
                   <h3 className="text-xl font-black mb-8 italic">{t('patientDashboard.profile')}</h3>
                   <div className="space-y-4 relative z-10">
                      <button onClick={() => setActiveModal('profile')} className="w-full text-left p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('common.name')}</p>
                         <p className="font-black text-lg mt-1">{user?.prenom} {user?.nom}</p>
                      </button>
                      <div className="p-5 bg-white/5 border border-white/10 rounded-2xl">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('patient.id')}</p>
                         <p className="font-black text-lg mt-1">#DM-{patientProfile?.id || '?'}</p>
                      </div>
                   </div>
                   <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl"></div>
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
                   <h2 className="text-lg font-black text-slate-900 mb-6 italic border-b pb-4">
                     {t('patientDashboard.medicalRecord', 'Mon dossier médical')}
                   </h2>
                   {data.dossiers.length === 0 ? (
                     <p className="text-sm text-slate-500 font-bold">
                       {t('patientDashboard.noMedicalRecord', 'Aucun dossier médical disponible pour le moment.')}
                     </p>
                   ) : (
                     <div className="space-y-3 text-sm">
                       {data.dossiers.map((dossier) => (
                         <div key={dossier.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                           <p className="font-bold text-slate-700">
                             {t('patientDashboard.medicalRecordRef', 'Référence')}: {dossier.numero_dossier || `#${dossier.id}`}
                           </p>
                           {dossier.groupe_sanguin && (
                             <p className="text-slate-600">
                               {t('patientDashboard.bloodGroup', 'Groupe sanguin')}: <span className="font-bold">{dossier.groupe_sanguin}</span>
                             </p>
                           )}
                           {dossier.allergies && (
                             <p className="text-slate-600">
                               {t('patientDashboard.allergies', 'Allergies')}: {dossier.allergies}
                             </p>
                           )}
                         </div>
                       ))}
                     </div>
                   )}
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
                   <h2 className="text-lg font-black text-slate-900 mb-6 italic border-b pb-4">{t('patientDashboard.recentActivity')}</h2>
                   <div className="space-y-4">
                      {data.analyses.slice(0, 3).map((a, i) => (
                        <div key={i} className="flex items-center justify-between group">
                           <div className="flex items-center gap-3">
                              <span className={`w-2 h-2 rounded-full ${a.statut === 'terminee' ? 'bg-green-500' : 'bg-amber-400'}`}></span>
                              <p className="font-black text-slate-700 text-xs">{a.type_analyse}</p>
                           </div>
                           <p className="text-[10px] font-bold text-slate-300">BIO</p>
                        </div>
                      ))}
                      {data.imageries.slice(0, 3).map((img, i) => (
                        <div key={i} className="flex items-center justify-between group cursor-pointer hover:bg-slate-50 p-1 rounded-lg transition-colors" onClick={() => { setSelectedImagerie(img); setActiveModal('imagerie_detail'); }}>
                           <div className="flex items-center gap-3">
                              <span className={`w-2 h-2 rounded-full ${img.statut === 'terminee' ? 'bg-indigo-500' : 'bg-amber-400'}`}></span>
                              <p className="font-black text-slate-700 text-xs">{img.type_examen}</p>
                           </div>
                           <p className="text-[10px] font-bold text-slate-300">RAD</p>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>

          <Modal isOpen={activeModal === 'booking'} onClose={() => setActiveModal(null)} title={t('patientDashboard.bookAppt')}>
            <form onSubmit={handleBooking} className="space-y-6">
              <p className="text-xs text-slate-500 font-bold mb-4">{t('patient.bookAppointmentSubtitle')}</p>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('patient.structure')}</label>
                <select value={selectedStructureId} onChange={(e) => { setSelectedStructureId(e.target.value); setAppointmentForm({ ...appointmentForm, medecin_id: '', date_heure: getMinDateTimeLocalWithAdvanceHours(RDV_MIN_ADVANCE_HOURS) }); }} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold">
                  <option value="">{t('patient.selectStructure')}</option>
                  {data.structures.map(s => (
                    <option key={s.id} value={s.id}>{s.nom}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('patient.doctor')}</label>
                <select required disabled={!selectedStructureId} value={appointmentForm.medecin_id} onChange={(e) => setAppointmentForm({ ...appointmentForm, medecin_id: e.target.value, date_heure: getMinDateTimeLocalWithAdvanceHours(RDV_MIN_ADVANCE_HOURS) })} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold">
                  <option value="">{t('patient.selectDoctor')}</option>
                  {selectedStructureId && data.medecins.filter(m => m.structure_id === Number(selectedStructureId)).length === 0 ? (
                    <option disabled value="">{t('patient.noDoctorsInStructure')}</option>
                  ) : (
                    data.medecins.filter(m => m.structure_id === Number(selectedStructureId)).map(m => (
                      <option key={m.id} value={m.id}>
                        Dr. {m.prenom} {m.nom}
                        {` - ${m.specialite || t('patientDashboard.specialtyUnknown', 'Spécialité non renseignée')}`}
                      </option>
                    ))
                  )}
                </select>
              </div>
              {appointmentForm.medecin_id && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('patientDashboard.doctorWeeklyAvailability')}</p>
                  {medecinDisponibilites.length === 0 ? (
                    <p className="text-xs font-bold text-amber-700">{t('patientDashboard.noDoctorAvailability')}</p>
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
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('patientDashboard.dateTime')}</label>
                <p className="text-[10px] text-slate-500 font-bold ml-4">{t('patientDashboard.rdvMinAdvanceHint')}</p>
                <input
                  type="datetime-local"
                  required
                  min={getMinDateTimeLocalWithAdvanceHours(RDV_MIN_ADVANCE_HOURS)}
                  value={appointmentForm.date_heure}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, date_heure: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('patientDashboard.reason')}</label>
                <textarea required value={appointmentForm.motif} onChange={(e) => setAppointmentForm({...appointmentForm, motif: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" rows="3" />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black shadow-xl hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest">{t('patientDashboard.confirmAppt')}</button>
            </form>
          </Modal>

          <Modal isOpen={activeModal === 'profile'} onClose={() => setActiveModal(null)} title={t('patientDashboard.editProfile')}>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                 <input placeholder={t('patientDashboard.firstName')} type="text" value={profileForm.prenom} onChange={(e) => setProfileForm({...profileForm, prenom: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" />
                 <input placeholder={t('patientDashboard.lastName')} type="text" value={profileForm.nom} onChange={(e) => setProfileForm({...profileForm, nom: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" />
              </div>
              <input placeholder={t('patientDashboard.email')} type="email" value={profileForm.email} onChange={(e) => setProfileForm({...profileForm, email: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" />
              <div className="grid grid-cols-2 gap-4">
                 <input type="date" value={profileForm.date_naissance} onChange={(e) => setProfileForm({...profileForm, date_naissance: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" />
                 <select value={profileForm.genre} onChange={(e) => setProfileForm({...profileForm, genre: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold">
                   <option value="">—</option>
                   <option value="M">M</option>
                   <option value="F">F</option>
                 </select>
              </div>
              <input placeholder={t('common.address')} type="text" value={profileForm.adresse} onChange={(e) => setProfileForm({...profileForm, adresse: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" />
              <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest">{t('patientDashboard.save')}</button>
            </form>
          </Modal>

          <Modal isOpen={activeModal === 'imagerie_detail'} onClose={() => setActiveModal(null)} title={t('patientDashboard.imagingResultTitle')} maxWidth="max-w-2xl">
             {selectedImagerie && (
                <div className="space-y-6">
                  <div className="p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
                     <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">{t('patientDashboard.examType')}</p>
                     <p className="text-xl font-black text-slate-900">{selectedImagerie.type_examen}</p>
                  </div>
                  {selectedImagerie.compte_rendu ? (
                    <div className="space-y-4">
                      <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('patientDashboard.diagnosticReport')}</p>
                         <p className="font-bold text-slate-700 whitespace-pre-wrap leading-relaxed">{selectedImagerie.compte_rendu}</p>
                      </div>
                      {selectedImagerie.image_url && (
                        <div className="space-y-2">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('patientDashboard.associatedImage')}</p>
                          <div className="rounded-3xl overflow-hidden border-4 border-slate-100 shadow-lg">
                             <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${selectedImagerie.image_url}`} alt="Radio" className="w-full h-auto object-cover" />
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                       <div className="text-4xl mb-4">⏳</div>
                       <p className="font-black text-slate-400 uppercase text-xs">{t('patientDashboard.examProcessing')}</p>
                    </div>
                  )}
                </div>
             )}
          </Modal>
          
          {printData && (
            <div id="print-section" className="hidden">
               <div className="flex justify-between items-start border-b-4 border-slate-900 pb-10 mb-10">
                  <div>
                    <h1 className="text-4xl font-black uppercase tracking-tighter text-slate-900">MediCare Santé</h1>
                  </div>
               </div>
               <div className="mb-20">
                  <div className="min-h-[400px] bg-white p-10 border-2 border-slate-100 rounded-[2.5rem] relative">
                     <div className="whitespace-pre-wrap font-black text-lg leading-relaxed text-slate-800">
                        {printData.consult.ordonnance}
                     </div>
                  </div>
               </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
