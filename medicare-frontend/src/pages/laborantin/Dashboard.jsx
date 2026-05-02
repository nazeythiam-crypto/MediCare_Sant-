import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { logger } from '../../utils/logger';
import { 
  BarChart, Bar, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';

export default function LaborantinDashboard() {
  const { t } = useTranslation();
  const [data, setData] = useState({ analyses: [], patients: [] });
  const [_loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  const [chartData, setChartData] = useState([]);

  const [form, setForm] = useState({ analyse_id: '', resultats: '', interpretation: '' });

  const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#ef4444'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [anaRes, patRes] = await Promise.all([
        api.get('/analyses').catch(() => ({ data: [] })),
        api.get('/patients').catch(() => ({ data: [] }))
      ]);
      setData({ analyses: anaRes.data || [], patients: patRes.data || [] });
      
      const counts = (anaRes.data || []).reduce((acc, item) => {
        const s = item.statut || 'en_attente';
        acc[s] = (acc[s] || 0) + 1;
        return acc;
      }, {});
      setChartData(Object.keys(counts).map(k => ({ name: k.toUpperCase(), count: counts[k] })));
    } catch (e) { logger.error(e); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/analyses/${form.analyse_id}`, { ...form, statut: 'terminee' });
      setForm({ analyse_id: '', resultats: '', interpretation: '' });
      setActiveModal(null);
      fetchData();
      alert(t('laborantin.savedSuccess'));
    } catch (e) { alert(t('laborantin.saveError')); logger.error(e); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">{t('laborantin.title')}</h1>
          <p className="text-[10px] font-black text-orange-600 uppercase tracking-[0.3em] mt-1">{t('laborantin.subtitle')}</p>
        </div>
        <button onClick={() => setActiveModal('add')} className="px-8 py-4 bg-orange-600 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-widest shadow-xl shadow-orange-200 hover:scale-105 transition-transform">
          {t('laborantin.enterResults')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
          <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
            <span className="w-2 h-7 bg-orange-500 rounded-full"></span>
            {t('laborantin.workload')}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontWeight: 900, fontSize: 10}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontWeight: 900, fontSize: 10}} />
                <Tooltip />
                <Bar dataKey="count" radius={[10, 10, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
           <StatCard label={t('laborantin.totalAnalyses')} value={data.analyses.length} color="amber" icon="🔬" />
           <StatCard label={t('laborantin.inProgress')} value={data.analyses.filter(a => a.statut !== 'terminee').length} color="indigo" icon="⏳" />
        </div>
      </div>

      <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 mb-8 italic">{t('laborantin.recentAnalyses')}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-400 font-black uppercase text-[10px] tracking-widest border-b border-slate-50">
                <th className="pb-6">{t('common.patient')}</th>
                <th className="pb-6">{t('laborantin.analyseType')}</th>
                <th className="pb-6">{t('common.status')}</th>
                <th className="pb-6 text-right">{t('common.action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.analyses.map((ana, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="py-6 font-black text-slate-900">{t('common.patient')} #{ana.patient_id}</td>
                  <td className="py-6 font-bold text-slate-500 italic uppercase">{ana.type_analyse}</td>
                  <td className="py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase ${ana.statut === 'terminee' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {ana.statut === 'terminee' ? t('common.completed') : t('common.pending')}
                    </span>
                  </td>
                  <td className="py-6 text-right font-black text-orange-600 uppercase text-[10px] tracking-widest cursor-pointer hover:underline" onClick={() => { setForm({ ...form, analyse_id: ana.id }); setActiveModal('add'); }}>{t('laborantin.enterResultsAction')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={activeModal === 'add'} onClose={() => setActiveModal(null)} title={t('laborantin.validationTitle')} maxWidth="max-w-2xl">
         <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('laborantin.selectAnalyse')}</label>
              <select required value={form.analyse_id} onChange={(e) => setForm({...form, analyse_id: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold">
                <option value="">{t('common.select')}</option>
                {data.analyses.map(ana => (<option key={ana.id} value={ana.id}>{ana.type_analyse} - #{ana.patient_id}</option>))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('laborantin.resultsInterpretation')}</label>
              <textarea required value={form.resultats} onChange={(e) => setForm({...form, resultats: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" rows="5" placeholder={t('laborantin.resultsPlaceholder')} />
            </div>
            <button type="submit" className="w-full py-6 bg-orange-600 text-white rounded-[2rem] font-black uppercase text-[10px] tracking-widest shadow-2xl transition-all">{t('laborantin.publishToDossier')}</button>
         </form>
      </Modal>
    </div>
  );
}
