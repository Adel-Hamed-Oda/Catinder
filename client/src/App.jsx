import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CatStepSpawner from './components/CatStepSpawner';
import LanguageSwitcher from './components/LanguageSwitcher';
import LogoutButton from './components/LogoutButton';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { LanguageProvider } from './i18n/LanguageContext';
import { useLanguage } from './i18n/useLanguage';
import AuthPage from './pages/AuthPage';
import MatchesPage from './pages/MatchesPage';
import ProfilePage from './pages/ProfilePage';
import SwipePage from './pages/SwipePage';

function AppRoutes() {
  const { user, myCat, loadingCat } = useAuth();
  const { t } = useLanguage();

  if (loadingCat) {
    return <p className="empty-state">{t('app.loadingCats')}</p>;
  }

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<AuthPage />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={myCat ? <SwipePage /> : <Navigate to="/profile" replace />}
      />
      <Route
        path="/matches"
        element={myCat ? <MatchesPage /> : <Navigate to="/profile" replace />}
      />
      <Route
        path="/profile"
        element={<ProfilePage key={myCat?._id || 'new-cat'} />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function AppShell() {
  const { user } = useAuth();

  return (
    <div className={`app-shell${user ? ' app-shell-authenticated' : ''}`}>
      <Navbar />
      <main className="app-main">
        <AppRoutes />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <CatStepSpawner />
          <div className="top-right-controls">
            <LogoutButton />
            <LanguageSwitcher />
          </div>
          <AppShell />
          <ToastContainer
            position="top-right"
            autoClose={3500}
            newestOnTop
            closeOnClick
            pauseOnHover
            theme="light"
          />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
