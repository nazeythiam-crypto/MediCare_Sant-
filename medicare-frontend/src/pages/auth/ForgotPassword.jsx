import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import LanguageSwitcher from '../../components/LanguageSwitcher';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1); // 1: Email, 2: Reset Form
  const [resetData, setResetData] = useState({ otp: '', nouveau_mot_de_passe: '', confirmation: '' });
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || t('auth.requestError'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (resetData.nouveau_mot_de_passe !== resetData.confirmation) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/reset-password', { 
        email, 
        otp: resetData.otp, 
        nouveau_mot_de_passe: resetData.nouveau_mot_de_passe 
      });
      alert(t('auth.resetSuccess'));
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || t('auth.resetError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 -left-20 w-72 h-72 bg-blue-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-30 animate-pulse delay-700"></div>

      <div className="absolute top-8 right-8 z-20">
        <LanguageSwitcher />
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10 animate-fade-in">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-4 bg-primary-600 rounded-3xl shadow-xl shadow-primary-200 mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">
            {step === 1 ? t('auth.forgotPasswordTitle') : t('auth.resetTitle')}
          </h2>
          <p className="mt-3 text-slate-500 font-medium italic">
            {step === 1 ? t('auth.forgotPasswordSubtitle') : t('auth.resetSubtitle')}
          </p>
        </div>

        <div className="glass-card p-8 sm:p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 bg-white">
          {error && <div className="mb-4 bg-red-50 text-red-700 p-4 rounded-2xl text-xs font-bold">{error}</div>}
          {message && <div className="mb-4 bg-blue-50 text-blue-700 p-4 rounded-2xl text-xs font-bold">{message}</div>}

          {step === 1 ? (
            <form className="space-y-6" onSubmit={handleEmailSubmit}>
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">{t('auth.email')}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 font-bold"
                  placeholder={t('auth.emailPlaceholder')}
                />
              </div>
              <button disabled={loading} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">
                {loading ? t('auth.sending') : t('auth.sendLink')}
              </button>
            </form>
          ) : (
            <form className="space-y-6" onSubmit={handleResetSubmit}>
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">{t('auth.verificationCode')}</label>
                <input
                  type="text"
                  required
                  maxLength="6"
                  value={resetData.otp}
                  onChange={(e) => setResetData({...resetData, otp: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 font-bold text-center tracking-[0.5em] text-lg"
                  placeholder="------"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">{t('auth.newPassword')}</label>
                <input
                  type="password"
                  required
                  value={resetData.nouveau_mot_de_passe}
                  onChange={(e) => setResetData({...resetData, nouveau_mot_de_passe: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 font-bold"
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">{t('auth.confirmPassword')}</label>
                <input
                  type="password"
                  required
                  value={resetData.confirmation}
                  onChange={(e) => setResetData({...resetData, confirmation: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 font-bold"
                  placeholder="••••••••"
                />
              </div>
              <button disabled={loading} className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">
                {loading ? t('auth.processing') : t('auth.resetAction')}
              </button>
            </form>
          )}

          <div className="mt-8 text-center">
            <Link to="/login" className="text-sm font-black text-primary-600 hover:underline">
              {t('auth.backToLogin')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
