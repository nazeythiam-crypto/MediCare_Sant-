import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import { logger } from '../../utils/logger';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';

export default function InfirmierDashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [data, setData] = useState({ constantes: [], patients: [] });
  const [_loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  const [chartData, setChartData] = useState([]);

  const [form, setForm] = useState({
    patient_id: '',
    temperature: '',
    tension_arterielle: '',
    frequence_cardiaque: '',
    glycemie: '',
    diurese: '',
    poids: '',
    taille: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [constRes, patRes] = await Promise.all([
        api.get('/constantes').catch(() => ({ data: [] })),
        api.get('/patients').catch(() => ({ data: [] }))
      ]);
      setData({ constantes: constRes.data || [], patients: patRes.data || [] });
      
      const trends = (constRes.data || []).slice(-10).map((c, i) => ({
        name: `Msd ${i+1}`,
        temp: parseFloat(c.temperature) || 0,
        fc: parseInt(c.frequence_cardiaque) || 0
      }));
      setChartData(trends);
    } catch (e) { logger.error(e); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/constantes', { ...form, infirmier_id: user?.id });
      setForm({ patient_id: '', temperature: '', tension_arterielle: '', frequence_cardiaque: '', glycemie: '', diurese: '', poids: '', taille: '' });
      setActiveModal(null);
      fetchData();
      alert(t('infirmier.savedSuccess'));
    } catch { alert(t('infirmier.saveError')); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">{t('infirmier.title')}</h1>
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] mt-1">{t('infirmier.subtitle')}</p>
        </div>
        <button onClick={() => setActiveModal('add')} className="px-8 py-4 bg-blue-600 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-200 hover:scale-105 transition-transform">
          {t('infirmier.newVitals')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
          <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
            <span className="w-2 h-7 bg-blue-600 rounded-full"></span>
            {t('infirmier.vitalTrends')}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" hide />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontWeight: 900, fontSize: 10}} />
                <Tooltip contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'}} />
                <Line type="monotone" dataKey="temp" stroke="#3b82f6" strokeWidth={4} dot={{r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 3}} />
                <Line type="monotone" dataKey="fc" stroke="#ef4444" strokeWidth={4} dot={{r: 6, fill: '#ef4444', stroke: '#fff', strokeWidth: 3}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
           <StatCard label={t('infirmier.totalMeasures')} value={data.constantes.length} color="blue" icon="📏" />
           <StatCard label={t('infirmier.activePatients')} value={data.patients.length} color="green" icon="👥" />
        </div>
      </div>

      <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 mb-8 italic">{t('infirmier.recentActivities')}</h2>
        <div className="space-y-4">
          {data.constantes.slice(0,5).map((c, i) => (
            <div key={i} className="flex justify-between items-center p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
               <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center font-black text-xs text-slate-400 border border-slate-200">#P</div>
                 <div>
                   <p className="font-black text-slate-900">{t('common.patient')} #{c.patient_id}</p>
                   <p className="text-[10px] font-bold text-slate-400 uppercase">T: {c.temperature}°C • TA: {c.tension_arterielle}{c.poids ? ` • ${c.poids} kg` : ''}{c.taille ? ` • ${c.taille} cm` : ''}</p>
                 </div>
               </div>
               <span className="text-[10px] font-black text-slate-300 italic uppercase">{new Date(c.created_at).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={activeModal === 'add'} onClose={() => setActiveModal(null)} title={t('infirmier.newEntry')} maxWidth="max-w-2xl">
         <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('common.patient')}</label>
              <select required value={form.patient_id} onChange={(e) => setForm({...form, patient_id: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold">
                <option value="">{t('common.select')}</option>
                {data.patients.map(p => (<option key={p.id} value={p.id}>{p.utilisateur ? `${p.utilisateur.prenom} ${p.utilisateur.nom}` : `#${p.id}`}</option>))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('infirmier.temperature', 'Température (°C)')}</label>
                <input type="number" step="0.1" required value={form.temperature} onChange={(e) => setForm({...form, temperature: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('infirmier.bloodPressure', 'Tension (TA)')}</label>
                <input type="text" required value={form.tension_arterielle} onChange={(e) => setForm({...form, tension_arterielle: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('infirmier.heartRate', 'Fréq. Cardiaque / Pouls (bpm)')}</label>
                <input type="number" required value={form.frequence_cardiaque} onChange={(e) => setForm({...form, frequence_cardiaque: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('infirmier.bloodSugar', 'Glycémie (g/L)')}</label>
                <input type="number" step="0.01" value={form.glycemie} onChange={(e) => setForm({...form, glycemie: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('infirmier.diuresis', 'Diurèse')}</label>
                <input type="text" placeholder="mL/24h ou desc." value={form.diurese} onChange={(e) => setForm({...form, diurese: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('infirmier.weight', 'Poids (kg)')}</label>
                <input type="number" step="0.1" value={form.poids} onChange={(e) => setForm({...form, poids: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('infirmier.height', 'Taille (cm)')}</label>
                <input type="number" step="0.1" value={form.taille} onChange={(e) => setForm({...form, taille: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" />
              </div>
            </div>
            <button type="submit" className="w-full py-6 bg-blue-600 text-white rounded-[2rem] font-black uppercase text-[10px] tracking-widest shadow-2xl transition-all active:scale-95">{t('infirmier.saveData')}</button>
         </form>
      </Modal>
    </div>
  );
}
