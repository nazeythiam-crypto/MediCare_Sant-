import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import { getTodayForDateInput } from '../../utils/dateUtils';
import { logger } from '../../utils/logger';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';

export default function MedecinDashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [data, setData] = useState({
    rendezVous: [], consultations: [], patients: [], analyses: [], imageries: [], constantes: [], dossiers: []
  });
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedImagerie, setSelectedImagerie] = useState(null);
  const [printData, setPrintData] = useState(null);

  const [consultationForm, setConsultationForm] = useState({ rendez_vous_id: '', diagnostic: '', observations: '', ordonnance: '' });
  const [dossierForm, setDossierForm] = useState({
    numero_dossier: '', medecin_traitant_id: '', date_entree: '', date_sortie: '',
    diagnostic_entree: '', diagnostic_sortie: '', histoire_maladie: '', examen_physique_appareils: '',
    resume_syndromique: '', groupe_sanguin: '', allergies: '', antecedents: '', maladies_chroniques: ''
  });
  const [evolutionForm, setEvolutionForm] = useState({ date_evolution: new Date().toISOString().slice(0, 10), contenu: '' });
  const [showDossierForm, setShowDossierForm] = useState(false);
  const [dossierDetail, setDossierDetail] = useState(null);
  const [imagerieForm, setImagerieForm] = useState({ type_examen: '' });
  const [analyseForm, setAnalyseForm] = useState({ type_analyse: '' });

  useEffect(() => {
    fetchMedecinData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedPatientId && data.dossiers?.length >= 0) {
      const d = data.dossiers.find(x => x.patient_id === selectedPatientId && x.structure_id === user?.structure_id);
      if (d) {
        setDossierForm({
          numero_dossier: d.numero_dossier || '', medecin_traitant_id: d.medecin_traitant_id || '', date_entree: d.date_entree || '', date_sortie: d.date_sortie || '',
          diagnostic_entree: d.diagnostic_entree || '', diagnostic_sortie: d.diagnostic_sortie || '', histoire_maladie: d.histoire_maladie || '', examen_physique_appareils: d.examen_physique_appareils || '',
          resume_syndromique: d.resume_syndromique || '', groupe_sanguin: d.groupe_sanguin || '', allergies: d.allergies || '', antecedents: d.antecedents || '', maladies_chroniques: d.maladies_chroniques || ''
        });
        api.get(`/dossiers-medicaux/${d.id}`).then(r => setDossierDetail(r.data)).catch(() => setDossierDetail(null));
      } else {
        setDossierForm({
          numero_dossier: '', medecin_traitant_id: user?.id || '', date_entree: getTodayForDateInput(), date_sortie: '',
          diagnostic_entree: '', diagnostic_sortie: '', histoire_maladie: '', examen_physique_appareils: '', resume_syndromique: '',
          groupe_sanguin: '', allergies: '', antecedents: '', maladies_chroniques: ''
        });
        setDossierDetail(null);
      }
    } else {
      setDossierDetail(null);
    }
  }, [selectedPatientId, data.dossiers, user?.structure_id, user?.id]);

  const fetchMedecinData = async () => {
    try {
      setLoading(true);
      const [rendezVous, consultations, patients, analyses, imageries, constantes, dossiers] = await Promise.all([
        api.get('/rendez-vous').catch(() => ({ data: [] })),
        api.get('/consultations').catch(() => ({ data: [] })),
        api.get('/patients').catch(() => ({ data: [] })),
        api.get('/analyses').catch(() => ({ data: [] })),
        api.get('/imageries').catch(() => ({ data: [] })),
        api.get('/constantes').catch(() => ({ data: [] })),
        api.get('/dossiers-medicaux').catch(() => ({ data: [] }))
      ]);

      const rdvs = (rendezVous.data || []).filter(r => r.medecin_id === user?.id);
      setData({
        rendezVous: rdvs.filter(r => r.statut === 'confirme').slice(0, 10),
        consultations: (consultations.data || []).slice(0, 10),
        patients: (patients.data || []).slice(0, 50),
        analyses: (analyses.data || []),
        imageries: (imageries.data || []),
        constantes: (constantes.data || []),
        dossiers: dossiers.data || []
      });
    } catch (err) {
      logger && logger.error && logger.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateConsultation = async (e) => {
    e.preventDefault();
    try {
      await api.post('/consultations', { ...consultationForm });
      setConsultationForm({ rendez_vous_id: '', diagnostic: '', observations: '', ordonnance: '' });
      setActiveModal(null);
      fetchMedecinData();
      alert(t('medecin.createSuccess'));
    } catch (err) { alert(err.response?.data?.message || t('common.error')); logger.error(err); }
  };

  const getPatientHistory = (pId) => {
    const pConsults = data.consultations.filter(c => {
      const rdv = data.rendezVous.find(r => r.id === c.rendez_vous_id);
      return rdv?.patient_id === pId;
    });
    return {
      consultations: pConsults,
      analyses: data.analyses.filter(a => a.patient_id === pId),
      imageries: data.imageries.filter(i => i.patient_id === pId),
      constantes: data.constantes.filter(c => c.patient_id === pId)
    };
  };

  const getPatientDossier = (pId) => data.dossiers.find(d => d.patient_id === pId && d.structure_id === user?.structure_id);

  const sanitizeDossierForm = (form) => {
    const o = { ...form };
    Object.keys(o).forEach(k => { if (o[k] === '') o[k] = null; });
    return o;
  };

  const handleSaveDossier = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) return;
    try {
      const existing = getPatientDossier(selectedPatientId);
      const payload = sanitizeDossierForm(dossierForm);
      let res;
      if (existing) {
        res = await api.put(`/dossiers-medicaux/${existing.id}`, payload);
      } else {
        res = await api.post('/dossiers-medicaux', { patient_id: selectedPatientId, structure_id: user?.structure_id, ...payload });
      }
      setShowDossierForm(false);
      const fullDossier = await api.get(`/dossiers-medicaux/${res.data.id}`);
      setDossierDetail(fullDossier.data);
      fetchMedecinData();
      alert(t('common.updateSuccess'));
    } catch (err) { alert(err.response?.data?.message || err.response?.data?.error || t('common.error')); logger.error(err); }
  };

  const handleAddEvolution = async (e) => {
    e.preventDefault();
    const dossier = getPatientDossier(selectedPatientId) || dossierDetail;
    if (!dossier?.id) { alert(t('medecin.createDossierAlert')); return; }
    try {
      await api.post('/evolutions-journalieres', { dossier_medical_id: dossier.id, ...evolutionForm });
      setEvolutionForm({ date_evolution: new Date().toISOString().slice(0, 10), contenu: '' });
      const r = await api.get(`/dossiers-medicaux/${dossier.id}`);
      setDossierDetail(r.data);
      fetchMedecinData();
      alert(t('common.updateSuccess'));
    } catch (err) { alert(err.response?.data?.message || t('common.error')); logger.error(err); }
  };

  const handleCreateImagerie = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) return;
    try {
      await api.post('/imageries', { patient_id: selectedPatientId, medecin_id: user?.id, type_examen: imagerieForm.type_examen });
      setImagerieForm({ type_examen: '' });
      fetchMedecinData();
      alert('Demande d\'imagerie envoyée');
    } catch (err) { alert(err.response?.data?.message || t('common.error')); logger.error(err); }
  };

  const handleCreateAnalyse = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) return;
    try {
      await api.post('/analyses', { patient_id: selectedPatientId, medecin_id: user?.id, type_analyse: analyseForm.type_analyse, statut: 'en_attente' });
      setAnalyseForm({ type_analyse: '' });
      fetchMedecinData();
      alert('Demande d\'analyse envoyée');
    } catch (err) { alert(err.response?.data?.message || t('common.error')); logger.error(err); }
  };

  const handlePrint = (consult, patient) => {
    setPrintData({ consult, patient });
    setTimeout(() => { window.print(); }, 500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="no-print">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            {t('medecin.title')} {user?.prenom} {user?.nom}
          </h1>
          <p className="mt-2 text-slate-500 font-medium">{t('medecin.subtitle')}</p>
        </div>
        <div className="flex gap-3 no-print">
          <button onClick={() => setActiveModal('consultation')} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black shadow-xl shadow-blue-200 transition-all flex items-center gap-2">
            <span>📋</span> {t('medecin.newConsultation')}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 no-print">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-4 text-slate-600 font-bold uppercase tracking-widest text-[10px]">{t('common.loading')}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 no-print">
            <StatCard label={t('medecin.appointments')} value={data.rendezVous.length} color="blue" icon="📅" />
            <StatCard label={t('medecin.analyses')} value={data.analyses.length} color="purple" icon="🔬" />
            <StatCard label={t('medecin.patients')} value={data.patients.length} color="indigo" icon="👤" />
            <StatCard label={t('medecin.imaging')} value={data.imageries.length} color="amber" icon="🩻" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 no-print">
            <div className="lg:col-span-2 space-y-10">
              <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
                <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                  <span className="w-2 h-7 bg-blue-600 rounded-full"></span>
                  {t('medecin.upcomingPatients')}
                </h2>
                <div className="space-y-4">
                  {data.rendezVous.length > 0 ? data.rendezVous.map((rdv, idx) => (
                    <div key={idx} className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:border-blue-200 transition-all group">
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-2xl group-hover:bg-blue-50 transition-colors">👤</div>
                        <div>
                          <p className="font-black text-slate-900 text-lg">{rdv.patient?.utilisateur ? `${rdv.patient.utilisateur.prenom} ${rdv.patient.utilisateur.nom}` : `Patient #${rdv.patient_id}`}</p>
                          <p className="text-sm text-slate-400 font-bold">{rdv.motif} • {new Date(rdv.date_heure).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { setSelectedPatientId(rdv.patient_id); setActiveModal('details'); }} className="px-5 py-2.5 bg-white text-blue-600 border border-blue-100 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-sm">Dossier</button>
                        <button onClick={() => { setConsultationForm({ ...consultationForm, rendez_vous_id: rdv.id }); setActiveModal('consultation'); }} className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform shadow-lg shadow-blue-100">Consult.</button>
                      </div>
                    </div>
                  )) : <p className="text-center py-10 font-bold text-slate-300 uppercase tracking-widest text-xs">{t('medecin.noAppointments')}</p>}
                </div>
              </div>
            </div>

            <div className="space-y-10">
              <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
                <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-2">
                  <span className="w-2 h-7 bg-slate-900 rounded-full"></span>
                  {t('medecin.actions')}
                </h2>
                <div className="grid grid-cols-1 gap-4">
                  <button onClick={() => setActiveModal('dossiers')} className="group flex items-center gap-5 p-6 bg-indigo-50 rounded-[2rem] border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                    <span className="w-14 h-14 rounded-2xl bg-white border border-indigo-100 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">📂</span>
                    <span className="font-black italic text-lg">{t('medecin.patientele')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <Modal isOpen={activeModal === 'consultation'} onClose={() => setActiveModal(null)} title={`📋 ${t('medecin.consultation')}`} maxWidth="max-w-3xl">
            <form onSubmit={handleCreateConsultation} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('medecin.patientRdv')}</label>
                <select required value={consultationForm.rendez_vous_id} onChange={(e) => setConsultationForm({ ...consultationForm, rendez_vous_id: e.target.value })} className="w-full px-8 py-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-blue-100 font-bold appearance-none transition-all">
                  <option value="">{t('common.select')}</option>
                  {data.rendezVous.map(rdv => <option key={rdv.id} value={rdv.id}>{rdv.patient?.utilisateur ? `${rdv.patient.utilisateur.prenom} ${rdv.patient.utilisateur.nom}` : `Patient #${rdv.patient_id}`}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('medecin.diagnostic')}</label>
                <textarea value={consultationForm.diagnostic} onChange={(e) => setConsultationForm({ ...consultationForm, diagnostic: e.target.value })} className="w-full px-8 py-6 bg-slate-50 border border-slate-200 rounded-[2rem] outline-none focus:ring-4 focus:ring-blue-100 font-bold" rows="3" placeholder="Diagnostic principal..." />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('medecin.observations')}</label>
                <textarea value={consultationForm.observations} onChange={(e) => setConsultationForm({ ...consultationForm, observations: e.target.value })} className="w-full px-8 py-6 bg-slate-50 border border-slate-200 rounded-[2rem] outline-none focus:ring-4 focus:ring-blue-100 font-bold" rows="3" placeholder="Notes complémentaires..." />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('medecin.prescription')}</label>
                <textarea value={consultationForm.ordonnance} onChange={(e) => setConsultationForm({ ...consultationForm, ordonnance: e.target.value })} className="w-full px-8 py-6 bg-blue-50 border border-blue-100 rounded-[2rem] outline-none focus:ring-4 focus:ring-blue-100 font-bold" rows="6" placeholder="Médicaments et posologie..." />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-6 rounded-[2rem] font-black shadow-[0_20px_50px_rgba(37,99,235,0.2)] hover:scale-[1.01] active:scale-95 transition-all uppercase tracking-widest">{t('medecin.saveConsultation')}</button>
            </form>
          </Modal>

          <Modal isOpen={activeModal === 'details' && selectedPatientId} onClose={() => { setActiveModal(null); setSelectedPatientId(null); }} title={`📄 ${t('medecin.patientRecord')}`} maxWidth="max-w-5xl">
            {(() => {
              const history = getPatientHistory(selectedPatientId);
              const patient = data.patients.find(p => p.id === selectedPatientId);
              return (
                <div className="space-y-12">
                  <div className="bg-slate-50 p-10 rounded-[4rem] border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight">{t('medecin.dossierMedical')}</h4>
                      <button onClick={() => setShowDossierForm(!showDossierForm)} className="px-6 py-2 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">{showDossierForm ? t('common.close') : (dossierDetail || getPatientDossier(selectedPatientId) ? t('common.edit') : t('common.create'))}</button>
                    </div>
                    {showDossierForm ? (
                      <form onSubmit={handleSaveDossier} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <input placeholder={t('medecin.dossierForm.numero')} value={dossierForm.numero_dossier} onChange={(e) => setDossierForm({ ...dossierForm, numero_dossier: e.target.value })} className="px-4 py-3 rounded-xl border font-bold" />
                          <input type="date" placeholder={t('medecin.dossierForm.dateEntree')} value={dossierForm.date_entree} onChange={(e) => setDossierForm({ ...dossierForm, date_entree: e.target.value })} className="px-4 py-3 rounded-xl border font-bold" />
                          <input type="date" placeholder={t('medecin.dossierForm.dateSortie')} value={dossierForm.date_sortie} onChange={(e) => setDossierForm({ ...dossierForm, date_sortie: e.target.value })} className="px-4 py-3 rounded-xl border font-bold" />
                        </div>
                        <input placeholder={t('medecin.dossierForm.diagEntree')} value={dossierForm.diagnostic_entree} onChange={(e) => setDossierForm({ ...dossierForm, diagnostic_entree: e.target.value })} className="w-full px-4 py-3 rounded-xl border font-bold" />
                        <input placeholder={t('medecin.dossierForm.diagSortie')} value={dossierForm.diagnostic_sortie} onChange={(e) => setDossierForm({ ...dossierForm, diagnostic_sortie: e.target.value })} className="w-full px-4 py-3 rounded-xl border font-bold" />
                        <textarea placeholder={t('medecin.dossierForm.histoire')} value={dossierForm.histoire_maladie} onChange={(e) => setDossierForm({ ...dossierForm, histoire_maladie: e.target.value })} rows="2" className="w-full px-4 py-3 rounded-xl border font-bold" />
                        <textarea placeholder={t('medecin.dossierForm.examenPhysique')} value={dossierForm.examen_physique_appareils} onChange={(e) => setDossierForm({ ...dossierForm, examen_physique_appareils: e.target.value })} rows="2" className="w-full px-4 py-3 rounded-xl border font-bold" />
                        <textarea placeholder={t('medecin.dossierForm.resume')} value={dossierForm.resume_syndromique} onChange={(e) => setDossierForm({ ...dossierForm, resume_syndromique: e.target.value })} rows="2" className="w-full px-4 py-3 rounded-xl border font-bold" />
                        <div className="grid grid-cols-2 gap-4">
                          <select value={dossierForm.groupe_sanguin} onChange={(e) => setDossierForm({ ...dossierForm, groupe_sanguin: e.target.value })} className="px-4 py-3 rounded-xl border font-bold">
                            <option value="">{t('medecin.dossierForm.groupeSanguin')}</option>
                            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => <option key={g} value={g}>{g}</option>)}
                          </select>
                          <input placeholder={t('medecin.dossierForm.allergies')} value={dossierForm.allergies} onChange={(e) => setDossierForm({ ...dossierForm, allergies: e.target.value })} className="px-4 py-3 rounded-xl border font-bold" />
                        </div>
                        <textarea placeholder={t('medecin.dossierForm.antecedents')} value={dossierForm.antecedents} onChange={(e) => setDossierForm({ ...dossierForm, antecedents: e.target.value })} rows="2" className="w-full px-4 py-3 rounded-xl border font-bold" />
                        <textarea placeholder={t('medecin.dossierForm.maladiesChroniques')} value={dossierForm.maladies_chroniques} onChange={(e) => setDossierForm({ ...dossierForm, maladies_chroniques: e.target.value })} rows="2" className="w-full px-4 py-3 rounded-xl border font-bold" />
                        <button type="submit" className="px-8 py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">{t('common.save')}</button>
                      </form>
                    ) : (dossierDetail || getPatientDossier(selectedPatientId)) && (
                      <div className="space-y-2 text-sm">
                        {(dossierDetail || getPatientDossier(selectedPatientId)).numero_dossier && <p><span className="font-black text-slate-400">N°:</span> {(dossierDetail || getPatientDossier(selectedPatientId)).numero_dossier}</p>}
                        {(dossierDetail || getPatientDossier(selectedPatientId)).date_entree && <p><span className="font-black text-slate-400">Entrée:</span> {(dossierDetail || getPatientDossier(selectedPatientId)).date_entree}</p>}
                        {(dossierDetail || getPatientDossier(selectedPatientId)).diagnostic_entree && <p><span className="font-black text-slate-400">Diag. entrée:</span> {(dossierDetail || getPatientDossier(selectedPatientId)).diagnostic_entree}</p>}
                        {(dossierDetail || getPatientDossier(selectedPatientId)).histoire_maladie && <p className="whitespace-pre-wrap">{(dossierDetail || getPatientDossier(selectedPatientId)).histoire_maladie}</p>}
                        {(dossierDetail || getPatientDossier(selectedPatientId)).allergies && <p><span className="font-black text-red-500">Allergies:</span> {(dossierDetail || getPatientDossier(selectedPatientId)).allergies}</p>}
                      </div>
                    )}
                    {!showDossierForm && !getPatientDossier(selectedPatientId) && <p className="text-slate-400 text-sm italic">{t('medecin.noDossierFound', 'Aucun dossier. Cliquez sur Créer.')}</p>}
                  </div>

                  {dossierDetail?.id && (
                    <div className="bg-slate-50 p-10 rounded-[4rem] border border-slate-100">
                      <h4 className="text-xl font-black text-slate-900 mb-6 tracking-tight">Évolution journalière</h4>
                      <form onSubmit={handleAddEvolution} className="flex gap-4 mb-6">
                        <input type="date" required value={evolutionForm.date_evolution} onChange={(e) => setEvolutionForm({ ...evolutionForm, date_evolution: e.target.value })} className="px-4 py-3 rounded-xl border flex-1" />
                        <input placeholder="Note d'évolution..." required value={evolutionForm.contenu} onChange={(e) => setEvolutionForm({ ...evolutionForm, contenu: e.target.value })} className="px-4 py-3 rounded-xl border flex-[3]" />
                        <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">Ajouter</button>
                      </form>
                      <div className="space-y-3">
                        {(dossierDetail.evolutions_journalieres || []).map((ev, i) => (
                          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100">
                            <span className="text-[10px] font-black text-slate-400">{ev.date_evolution}</span>
                            <p className="mt-1 font-bold text-slate-700">{ev.contenu}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-slate-50 p-10 rounded-[4rem] border border-slate-100 mb-8">
                    <h4 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">Prescrire un examen</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Bloc Imagerie */}
                      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <h5 className="font-black text-indigo-600 mb-4 flex items-center gap-2"><span>🩻</span> Imagerie / radiologie</h5>
                        <form onSubmit={handleCreateImagerie} className="flex gap-3">
                          <input placeholder="Ex: IRM, Scanner Thoracique..." required value={imagerieForm.type_examen} onChange={(e) => setImagerieForm({ ...imagerieForm, type_examen: e.target.value })} className="px-4 py-3 rounded-xl border flex-1 text-sm font-bold bg-slate-50" />
                          <button type="submit" className="px-5 py-3 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700">Demander</button>
                        </form>
                        <div className="mt-4 space-y-2">
                          {history.imageries.map((img, idx) => (
                            <div key={idx} className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
                              <span className="font-bold text-slate-700">{img.type_examen}</span>
                              <span className={`px-2 py-1 rounded text-[9px] font-black uppercase ${img.statut === 'terminee' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{img.statut}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {/* Bloc Analyse */}
                      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <h5 className="font-black text-purple-600 mb-4 flex items-center gap-2"><span>🔬</span> Analyses biologiques</h5>
                        <form onSubmit={handleCreateAnalyse} className="flex gap-3">
                          <input placeholder="Ex: NFS, Bilan hépatique..." required value={analyseForm.type_analyse} onChange={(e) => setAnalyseForm({ ...analyseForm, type_analyse: e.target.value })} className="px-4 py-3 rounded-xl border flex-1 text-sm font-bold bg-slate-50" />
                          <button type="submit" className="px-5 py-3 bg-purple-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-purple-700">Demander</button>
                        </form>
                        <div className="mt-4 space-y-2">
                          {history.analyses.map((ana, idx) => (
                            <div key={idx} className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center">
                              <span className="font-bold text-slate-700">{ana.type_analyse}</span>
                              <span className={`px-2 py-1 rounded text-[9px] font-black uppercase ${ana.statut === 'terminee' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{ana.statut}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-10 rounded-[4rem] border border-slate-100 mb-8">
                    <h4 className="text-2xl font-black text-slate-900 mb-10 tracking-tight">{t('medecin.consultationHistory')}</h4>
                    <div className="space-y-6">
                      {history.consultations.map((c, i) => (
                        <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative group">
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{t('medecin.consultationType')}</span>
                            <span className="text-[10px] font-bold text-slate-400">{new Date(c.date_consultation).toLocaleDateString()}</span>
                          </div>
                          <p className="font-black text-slate-900 text-xl mb-2">{c.diagnostic}</p>
                          <p className="text-sm text-slate-500 font-bold">{c.observations}</p>
                          {c.ordonnance && (
                            <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                              <div className="flex-1">
                                <p className="text-[10px] font-black text-slate-400 uppercase mb-2">{t('medecin.prescriptionLabel')}</p>
                                <p className="text-sm font-bold text-blue-600 italic">"{c.ordonnance.substring(0, 100)}..."</p>
                              </div>
                              <button onClick={() => handlePrint(c, patient)} className="ml-4 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform flex items-center gap-2">
                                <span>🖨️</span> {t('patientDashboard.print')}
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                      {history.consultations.length === 0 && <p className="text-center py-10 font-black text-slate-300 uppercase italic tracking-widest text-xs">Aucune consultation enregistrée</p>}
                    </div>
                  </div>
                </div>
              );
            })()}
          </Modal>

          <Modal isOpen={activeModal === 'dossiers'} onClose={() => setActiveModal(null)} title={`👥 ${t('medecin.patients')}`} maxWidth="max-w-4xl">
            <div className="bg-slate-50 rounded-[3rem] border border-slate-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-white border-b border-slate-100 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">
                    <th className="px-10 py-6">Patient</th>
                    <th className="px-10 py-6">Contact</th>
                    <th className="px-10 py-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.patients.map(p => (
                    <tr key={p.id} className="hover:bg-white transition-colors cursor-pointer" onClick={() => { setSelectedPatientId(p.id); setActiveModal('details'); }}>
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-black text-slate-400 text-xs">{p.utilisateur?.nom?.[0]?.toUpperCase()}</div>
                          <span className="font-black text-slate-900 text-lg">{p.utilisateur ? `${p.utilisateur.prenom} ${p.utilisateur.nom}` : `#${p.id}`}</span>
                        </div>
                      </td>
                      <td className="px-10 py-8 font-bold text-slate-400 text-xs italic">{p.utilisateur?.email || 'N/A'}</td>
                      <td className="px-10 py-8 text-right">
                        <button className="bg-slate-900 text-white px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-widest hover:scale-110 transition-transform">{t('common.consult')}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Modal>

          <Modal isOpen={activeModal === 'imagerie_detail' && selectedImagerie} onClose={() => { setActiveModal('details'); setSelectedImagerie(null); }} title="Cliché & Compte-Rendu" maxWidth="max-w-2xl">
            {selectedImagerie && (
              <div className="space-y-6">
                <div className="p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Fiche d'examen</p>
                  <p className="text-xl font-black text-slate-900">{selectedImagerie.type_examen}</p>
                </div>
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Interprétation Radiologue</p>
                  <p className="font-bold text-slate-700 whitespace-pre-wrap leading-relaxed">{selectedImagerie.compte_rendu || "En attente de rédaction..."}</p>
                </div>
                {selectedImagerie.image_url && (
                  <div className="rounded-3xl overflow-hidden border-4 border-slate-100 shadow-lg">
                    <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${selectedImagerie.image_url}`} alt="Radio" className="w-full h-auto" />
                  </div>
                )}
              </div>
            )}
          </Modal>

          {printData && (
            <div id="print-section" className="hidden">
              <div className="flex justify-between items-start border-b-4 border-slate-900 pb-10 mb-10">
                <div><h1 className="text-4xl font-black uppercase tracking-tighter text-slate-900">MediCare Santé</h1></div>
              </div>
              <div className="mb-20">
                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900 mb-8 border-l-8 border-slate-900 pl-6">Ordonnance Médicale</h2>
                <div className="min-h-[400px] bg-white p-10 border-2 border-slate-100 rounded-[2.5rem] relative">
                  <div className="whitespace-pre-wrap font-bold text-lg leading-relaxed text-slate-800">{printData.consult.ordonnance}</div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
