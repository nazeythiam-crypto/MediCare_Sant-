import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from './store/authStore';
import ErrorBoundary from './components/ErrorBoundary';
import LanguageSwitcher from './components/LanguageSwitcher';

// Composant pour protéger les routes
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import AdminDashboard from './pages/admin/Dashboard';
import PatientDashboard from './pages/patient/Dashboard';
import MedecinDashboard from './pages/medecin/Dashboard';
import InfirmierDashboard from './pages/infirmier/Dashboard';
import RadiologueDashboard from './pages/radiologue/Dashboard';
import LaborantinDashboard from './pages/laborantin/Dashboard';
import SecretaireDashboard from './pages/secretaire/Dashboard';
import Profile from './pages/Profile';


const Unauthorized = () => {
  const { t } = useTranslation();
  return (
    <div className="p-8 text-red-500 bg-red-50 rounded-lg mt-10">
      <h1 className="text-2xl font-bold">{t('common.unauthorizedTitle', 'Accès Refusé')}</h1>
      <p>{t('common.unauthorizedText', "Vous n'avez pas les permissions pour accéder à cette page.")}</p>
    </div>
  );
};

function App() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, logout, user } = useAuthStore();

  useEffect(() => {
    const lang = i18n.language || 'fr';
    document.documentElement.dir = lang.startsWith('ar') ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [i18n.language]);

  useEffect(() => {
    const roleTheme = isAuthenticated && user?.role ? user.role : 'public';
    document.documentElement.setAttribute('data-role-theme', roleTheme);
  }, [isAuthenticated, user?.role]);

  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen medicare-shell flex flex-col font-sans">
        {/* Navbar */}
        <header className="bg-[#fffdf9]/95 backdrop-blur border-b border-[#eadfcd]">
          <div className="max-w-7xl mx-auto py-3 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <h1 className="text-xl md:text-2xl font-semibold text-primary-600 flex items-center gap-2">
              <span className="bg-gradient-to-br from-primary-500 to-secondary-500 text-white p-1.5 rounded-xl shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </span>
              <span className="flex flex-col leading-tight">
                <span>MediCare Santé</span>
                <span className="text-xs text-slate-500 font-medium">espace de soins</span>
              </span>
            </h1>

            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              {isAuthenticated && (
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-600">
                    {t('auth.loggedInAs', 'Connecté en tant que:')} <span className="text-primary-600 font-bold">{user?.role}</span>
                  </span>
                  <button 
                    onClick={logout}
                    className="px-4 py-2 text-sm font-medium rounded-xl text-white bg-primary-600 hover:bg-primary-700 transition-colors shadow-sm"
                  >
                    {t('auth.logout', 'Déconnexion')}
                  </button>
                  <Link 
                    to="/profile" 
                    className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                    title={t('profile.title', 'Mon profil')}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </Link>

                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col relative">
          <div className="pointer-events-none absolute -top-8 -left-8 w-56 h-56 rounded-full bg-primary-100/50 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -right-8 w-56 h-56 rounded-full bg-secondary-100/60 blur-3xl" />
          <Routes>
            <Route path="/login" element={isAuthenticated ? <Navigate to={`/${user?.role}/dashboard`} replace /> : <Login />} />
            <Route path="/register" element={isAuthenticated ? <Navigate to={`/${user?.role}/dashboard`} replace /> : <Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            
            {/* Routes Admin */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* Routes Patient */}
            <Route path="/patient/dashboard" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <PatientDashboard />
              </ProtectedRoute>
            } />

            {/* Routes Médecin */}
            <Route path="/medecin/dashboard" element={
              <ProtectedRoute allowedRoles={['medecin']}>
                <MedecinDashboard />
              </ProtectedRoute>
            } />

            {/* Routes Infirmier */}
            <Route path="/infirmier/dashboard" element={
              <ProtectedRoute allowedRoles={['infirmier']}>
                <InfirmierDashboard />
              </ProtectedRoute>
            } />

            {/* Routes Radiologue */}
            <Route path="/radiologue/dashboard" element={
              <ProtectedRoute allowedRoles={['radiologue']}>
                <RadiologueDashboard />
              </ProtectedRoute>
            } />

            {/* Routes Laborantin */}
            <Route path="/laborantin/dashboard" element={
              <ProtectedRoute allowedRoles={['laborantin']}>
                <LaborantinDashboard />
              </ProtectedRoute>
            } />

            {/* Routes Secrétaire */}
            <Route path="/secretaire/dashboard" element={
              <ProtectedRoute allowedRoles={['secretaire']}>
                <SecretaireDashboard />
              </ProtectedRoute>
            } />
            
            {/* Routes Responsable */}
            <Route path="/responsable/dashboard" element={
              <ProtectedRoute allowedRoles={['responsable']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* Route Profil */}
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />


            {/* Redirection vers le tableau de bord approprié selon le rôle */}
            <Route path="/" element={
               isAuthenticated ? <Navigate to={`/${user?.role}/dashboard`} replace /> : <Navigate to="/login" replace />
            } />
            <Route path="*" element={
               isAuthenticated ? <Navigate to={`/${user?.role}/dashboard`} replace /> : <Navigate to="/login" replace />
            } />
          </Routes>
        </main>
      </div>
    </Router>
    </ErrorBoundary>
  );
}

export default App;
