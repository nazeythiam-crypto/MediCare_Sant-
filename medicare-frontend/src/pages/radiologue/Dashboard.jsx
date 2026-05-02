import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { logger } from '../../utils/logger';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip
} from 'recharts';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';

export default function RadiologueDashboard() {
  const { t } = useTranslation();
  const [data, setData] = useState({ imageries: [], patients: [] });
  const [_loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  const [chartData, setChartData] = useState([]);

  const [form, setForm] = useState({ imagerie_id: '', compte_rendu: '', observations: '' });
  const [selectedFile, setSelectedFile] = useState(null);

  const COLORS = ['#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [imgRes, patRes] = await Promise.all([
        api.get('/imageries').catch(() => ({ data: [] })),
        api.get('/patients').catch(() => ({ data: [] }))
      ]);
      setData({ imageries: imgRes.data || [], patients: patRes.data || [] });
      
      const counts = (imgRes.data || []).reduce((acc, item) => {
        const s = item.statut || 'en_attente';
        acc[s] = (acc[s] || 0) + 1;
        return acc;
      }, {});
      setChartData(Object.keys(counts).map(k => ({ name: k.toUpperCase(), value: counts[k] })));
    } catch (e) { logger.error(e); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('compte_rendu', form.compte_rendu);
      formData.append('observations', form.observations);
      formData.append('statut', 'terminee');
      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      await api.put(`/imageries/${form.imagerie_id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setForm({ imagerie_id: '', compte_rendu: '', observations: '' });
      setSelectedFile(null);
      setActiveModal(null);
      fetchData();
      alert(t('radiologue.savedSuccess'));
    } catch (e) { alert(t('radiologue.saveError')); logger.error(e); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">{t('radiologue.title')}</h1>
          <p className="text-[10px] font-black text-purple-600 uppercase tracking-[0.3em] mt-1">{t('radiologue.subtitle')}</p>
        </div>
        <button onClick={() => setActiveModal('add')} className="px-8 py-4 bg-purple-600 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-widest shadow-xl shadow-purple-200 hover:scale-105 transition-transform">
          {t('radiologue.newReport')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
          <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
            <span className="w-2 h-7 bg-purple-600 rounded-full"></span>
            {t('radiologue.examStatus')}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
           <StatCard label={t('radiologue.totalExams')} value={data.imageries.length} color="indigo" icon="🩻" />
           <StatCard label={t('radiologue.examStatus')} value={data.imageries.filter(i => i.statut !== 'terminee').length} color="amber" icon="⏳" />
        </div>
      </div>

      <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 mb-8 italic">{t('radiologue.examList')}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-400 font-black uppercase text-[10px] tracking-widest border-b border-slate-50">
                <th className="pb-6">{t('common.patient', 'Patient')}</th>
                <th className="pb-6">{t('radiologue.examType', 'Type Examen')}</th>
                <th className="pb-6">{t('common.status', 'Statut')}</th>
                <th className="pb-6 text-right">{t('common.action', 'Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.imageries.map((img, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="py-6 font-black text-slate-900">{t('common.patient')} #{img.patient_id}</td>
                  <td className="py-6 font-bold text-slate-500 italic uppercase tracking-tighter">{img.type_examen}</td>
                  <td className="py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase ${img.statut === 'terminee' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>
                      {img.statut === 'terminee' ? t('common.completed') : t('common.pending')}
                    </span>
                  </td>
                  <td className="py-6 text-right font-black text-purple-600 uppercase text-[10px] tracking-widest cursor-pointer hover:underline" onClick={() => { setForm({ ...form, imagerie_id: img.id }); setActiveModal('add'); }}>{t('radiologue.openDossier')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={activeModal === 'add'} onClose={() => setActiveModal(null)} title={t('radiologue.modalTitle')} maxWidth="max-w-2xl">
         <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('radiologue.examToValidate')}</label>
              <select required value={form.imagerie_id} onChange={(e) => setForm({...form, imagerie_id: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold">
                <option value="">{t('common.select')}</option>
                {data.imageries.map(img => (<option key={img.id} value={img.id}>{img.type_examen} - #{img.patient_id}</option>))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('radiologue.conclusions')}</label>
              <textarea required value={form.compte_rendu} onChange={(e) => setForm({...form, compte_rendu: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" rows="3" placeholder={t('radiologue.conclusionsPlaceholder')} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('radiologue.attachImage')}</label>
              <input type="file" onChange={(e) => setSelectedFile(e.target.files[0])} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold" accept="image/*,application/pdf" />
            </div>
            <button type="submit" className="w-full py-6 bg-purple-600 text-white rounded-[2rem] font-black uppercase text-[10px] tracking-widest shadow-2xl transition-all">{t('radiologue.validateBtn')}</button>
         </form>
      </Modal>
    </div>
  );
}
