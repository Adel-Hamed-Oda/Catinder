import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CatStepSpawner from './components/CatStepSpawner';
import LanguageSwitcher from './components/LanguageSwitcher';
import LogoutButton from './components/LogoutButton';
import Navbar from './components/Navbar';
import ThemeToggle from './components/ThemeToggle';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './context/useAuth';
import { useTheme } from './context/useTheme';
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
        element={
          myCat ? <SwipePage key={myCat._id} /> : <Navigate to="/profile" replace />
        }
      />
      <Route
        path="/matches"
        element={
          myCat ? (
            <MatchesPage key={myCat._id} />
          ) : (
            <Navigate to="/profile" replace />
          )
        }
      />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function AppShell() {
  const { user } = useAuth();
  const { theme } = useTheme();

  return (
    <>
      <CatStepSpawner />
      <div className="top-right-controls">
        <LogoutButton />
        <ThemeToggle />
        <LanguageSwitcher />
      </div>
      <div className={`app-shell${user ? ' app-shell-authenticated' : ''}`}>
        <Navbar />
        <main className="app-main">
          <AppRoutes />
        </main>
      </div>
      <ToastContainer
        position="top-right"
        autoClose={3500}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme={theme}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
