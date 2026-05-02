import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import { logger } from '../../utils/logger';
import LanguageSwitcher from '../../components/LanguageSwitcher';

export default function Login() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({ email: '', mot_de_passe: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    
    try {
      const res = await api.post('/auth/login', formData);
      const { utilisateur, token } = res.data;
      
      login(utilisateur, token);
      
      navigate(`/${utilisateur.role}/dashboard`, { replace: true });
    } catch (err) {
      logger.error('login error', err);
      setError(err.response?.data?.message || 'Erreur lors de la connexion. Veuillez vérifier vos identifiants.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative Blur Elements */}
      <div className="absolute top-0 -left-20 w-72 h-72 bg-primary-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-secondary-100 rounded-full blur-3xl opacity-30 animate-pulse delay-700"></div>

      <div className="absolute top-8 right-8 z-20">
        <LanguageSwitcher />
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10 animate-fade-in">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-4 bg-primary-600 rounded-3xl shadow-xl shadow-primary-200 mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">
            {t('auth.loginTitle')}
          </h2>
          <p className="mt-3 text-slate-500 font-medium">
            Accédez à votre espace MediCare Santé
          </p>
        </div>

        <div className="glass-card p-8 sm:p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/50">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-100 p-4 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex gap-3">
                  <div className="text-red-400">
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="text-sm text-red-700 font-medium">{error}</p>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="email" className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-2">
                {t('auth.email')}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="nom@exemple.com"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all font-medium"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center ml-2">
                <label htmlFor="password" className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {t('auth.password')}
                </label>
                <Link to="/forgot-password" title="Simulation" className="text-xs font-bold text-primary-600 hover:text-primary-700">Oublié?</Link>
              </div>
              <input
                id="mot_de_passe"
                name="mot_de_passe"
                type="password"
                autoComplete="current-password"
                required
                value={formData.mot_de_passe}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full btn-premium flex justify-center py-4 px-4 rounded-2xl text-white font-bold shadow-lg shadow-primary-200 ${loading ? 'bg-primary-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700 bg-gradient-to-r from-primary-600 to-primary-500'}`}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{t('common.loading')}</span>
                </div>
              ) : t('auth.loginButton')}
            </button>
            
            <div className="pt-4 text-center">
              <p className="text-sm text-slate-500 font-medium">
                Vous n'avez pas de compte?{' '}
                <Link to="/register" className="text-primary-600 font-bold hover:underline decoration-2 underline-offset-4">
                  {t('auth.registerButton')}
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
