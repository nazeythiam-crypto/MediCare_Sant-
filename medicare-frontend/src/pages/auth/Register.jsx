import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { logger } from '../../utils/logger';
import LanguageSwitcher from '../../components/LanguageSwitcher';

export default function Register() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    mot_de_passe: '',
    confirmPassword: '',
    telephone: '',
    structure_id: null
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const validatePassword = (password) => {
    if (password.length < 8) return t('auth.passwordTooShort');
    if (!/[a-z]/.test(password)) return t('auth.passwordLowercase');
    if (!/[A-Z]/.test(password)) return t('auth.passwordUppercase');
    if (!/[0-9]/.test(password)) return t('auth.passwordNumber');
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    const passwordError = validatePassword(formData.mot_de_passe);
    if (passwordError) {
      setError(passwordError);
      setLoading(false);
      return;
    }

    if (formData.mot_de_passe !== formData.confirmPassword) {
      setError(t('auth.passwordsDoNotMatch'));
      setLoading(false);
      return;
    }

    try {
      const { confirmPassword: _confirmPassword, ...submitData } = formData;
      await api.post('/auth/register', submitData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2000);
    } catch (err) {
      logger.error('registration error', err);
      setError(err.response?.data?.message || t('auth.registrationError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative Blur Elements */}
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-primary-200 rounded-full blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-0 -left-20 w-96 h-96 bg-purple-100 rounded-full blur-3xl opacity-20 animate-pulse delay-1000"></div>

      <div className="absolute top-8 right-8 z-20">
        <LanguageSwitcher />
      </div>

      <div className="max-w-xl w-full space-y-8 relative z-10 animate-fade-in">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-4 bg-primary-600 rounded-3xl shadow-xl shadow-primary-200 mb-6 transition-transform hover:scale-110">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">
            {t('auth.registerTitle')}
          </h2>
          <p className="mt-3 text-slate-500 font-medium">
            {t('auth.registerSubtitle')}
          </p>
        </div>

        <div className="glass-card p-8 sm:p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/50">
          {success && (
            <div className="bg-green-50 border border-green-100 p-4 rounded-2xl mb-6 flex items-center gap-3 animate-in fade-in zoom-in-95">
              <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center flex-shrink-0">✓</div>
              <p className="text-sm text-green-700 font-bold">{t('auth.registrationSuccess', 'Inscription réussie! Redirection...')}</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl mb-6 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
               <div className="text-red-400 mt-0.5 flex-shrink-0">
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
               </div>
               <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="nom" className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2">{t('auth.name')}</label>
                <input id="nom" name="nom" type="text" required value={formData.nom} onChange={handleChange} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all font-medium" />
              </div>
              <div className="space-y-1">
                <label htmlFor="prenom" className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2">{t('auth.firstName')}</label>
                <input id="prenom" name="prenom" type="text" required value={formData.prenom} onChange={handleChange} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all font-medium" />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="email" className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2">{t('auth.email')}</label>
              <input id="email" name="email" type="email" required value={formData.email} onChange={handleChange} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all font-medium" placeholder="nom@exemple.com" />
            </div>

            <div className="space-y-1">
              <label htmlFor="telephone" className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2">{t('auth.phone')}</label>
              <input id="telephone" name="telephone" type="tel" value={formData.telephone} onChange={handleChange} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all font-medium" placeholder="+222 00 00 00 00" />
            </div>

            <div className="space-y-1">
              <label htmlFor="mot_de_passe" className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2">{t('auth.password')}</label>
              <input id="mot_de_passe" name="mot_de_passe" type="password" required value={formData.mot_de_passe} onChange={handleChange} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all font-medium" placeholder="••••••••" />
              <p className="text-[10px] text-slate-400 mt-1 ml-2 font-medium">{t('auth.passwordRequirements')}</p>
            </div>

            <div className="space-y-1">
              <label htmlFor="confirmPassword" className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2">{t('auth.confirmPassword')}</label>
              <input id="confirmPassword" name="confirmPassword" type="password" required value={formData.confirmPassword} onChange={handleChange} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all font-medium" placeholder="••••••••" />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full btn-premium flex justify-center py-4 px-4 rounded-2xl text-white font-bold shadow-lg shadow-primary-200 mt-4 ${loading ? 'bg-primary-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700 bg-gradient-to-r from-primary-600 to-primary-500'}`}
            >
              {loading ? <div className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>{t('common.loading')}</span></div> : t('auth.registerButton')}
            </button>

            <div className="pt-4 text-center">
              <p className="text-sm text-slate-500 font-medium">
                {t('auth.alreadyHaveAccount')}{' '}
                <Link to="/login" className="text-primary-600 font-bold hover:underline decoration-2 underline-offset-4">
                  {t('auth.loginButton')}
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
