import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import { logger } from '../utils/logger';

export default function Profile() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    email: user?.email || '',
    telephone: user?.telephone || '',
    mot_de_passe: '',
    confirm_mot_de_passe: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError(null);

    const pwd = formData.mot_de_passe.trim();
    const confirmPwd = formData.confirm_mot_de_passe.trim();
    const wantsPasswordChange = Boolean(pwd || confirmPwd);

    if (wantsPasswordChange) {
      if (!pwd || !confirmPwd) {
        setError(t('auth.passwordChangeBothRequired'));
        setLoading(false);
        return;
      }
      if (pwd !== confirmPwd) {
        setError(t('auth.passwordMismatch'));
        setLoading(false);
        return;
      }
    }

    try {
      const updatePayload = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        telephone: formData.telephone
      };

      if (pwd) {
        updatePayload.mot_de_passe = pwd;
      }

      const res = await api.put('/utilisateurs/me', updatePayload);
      updateUser(res.data.user);
      setSuccess(true);
      setFormData(prev => ({ ...prev, mot_de_passe: '', confirm_mot_de_passe: '' }));
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
      logger.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
        <div className="bg-slate-900 p-12 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
          <div className="relative z-10">
            <h1 className="text-4xl font-black italic tracking-tighter mb-2">{t('profile.title', 'Mon profil')}</h1>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">{t('profile.subtitle', 'Gérez vos informations personnelles')}</p>
          </div>
        </div>

        <div className="p-12">
          {success && (
            <div className="mb-8 p-6 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl font-bold flex items-center gap-3 animate-in zoom-in duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {t('common.updateSuccess', 'Profil mis à jour avec succès !')}
            </div>
          )}

          {error && (
            <div className="mb-8 p-6 bg-red-50 border border-red-100 text-red-700 rounded-2xl font-bold flex items-center gap-3 animate-in zoom-in duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('auth.firstName', 'Prénom')}</label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                  className="w-full px-8 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] font-bold focus:ring-4 focus:ring-blue-100 focus:border-blue-300 transition-all outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('auth.name', 'Nom')}</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  className="w-full px-8 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] font-bold focus:ring-4 focus:ring-blue-100 focus:border-blue-300 transition-all outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('auth.email', 'Email')}</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-8 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] font-bold focus:ring-4 focus:ring-blue-100 focus:border-blue-300 transition-all outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('auth.phone', 'Téléphone')}</label>
                <input
                  type="text"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  className="w-full px-8 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] font-bold focus:ring-4 focus:ring-blue-100 focus:border-blue-300 transition-all outline-none"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8 flex items-center gap-2">
                <span className="w-1 h-5 bg-blue-600 rounded-full"></span>
                {t('profile.security', 'Sécurité')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('auth.newPassword', 'Nouveau mot de passe')}</label>
                  <input
                    type="password"
                    name="mot_de_passe"
                    value={formData.mot_de_passe}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full px-8 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] font-bold focus:ring-4 focus:ring-blue-100 focus:border-blue-300 transition-all outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{t('auth.confirmPassword', 'Confirmer')}</label>
                  <input
                    type="password"
                    name="confirm_mot_de_passe"
                    value={formData.confirm_mot_de_passe}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full px-8 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] font-bold focus:ring-4 focus:ring-blue-100 focus:border-blue-300 transition-all outline-none"
                  />
                </div>
              </div>
              <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-4 italic">
                {t('profile.passwordHint', 'Laissez vide pour conserver le mot de passe actuel')}
              </p>
            </div>

            <div className="flex justify-end pt-6">
              <button
                type="submit"
                disabled={loading}
                className="group relative px-12 py-5 bg-slate-900 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] overflow-hidden transition-all hover:scale-105 active:scale-95 disabled:opacity-70 shadow-2xl shadow-slate-200"
              >
                <span className="relative z-10 flex items-center gap-2">
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {t('common.save', 'Enregistrer')}
                </span>
                <div className="absolute inset-0 bg-blue-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
