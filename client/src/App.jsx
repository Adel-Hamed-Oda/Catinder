import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CatStepSpawner from './components/CatStepSpawner';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './context/useAuth';
import { useTheme } from './context/useTheme';
import { LanguageProvider } from './i18n/LanguageContext';
import { useLanguage } from './i18n/useLanguage';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';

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
          myCat ? <HomePage tab="swiping" /> : <Navigate to="/cats" replace />
        }
      />
      <Route
        path="/matches"
        element={
          myCat ? <HomePage tab="matches" /> : <Navigate to="/cats" replace />
        }
      />
      <Route path="/cats" element={<ProfilePage />} />
      <Route path="/profile" element={<Navigate to="/cats" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function AppShell() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();

  return (
    <>
      <CatStepSpawner />
      <Navbar />
      <div className={`app-shell${user ? ' app-shell-authenticated' : ''}`}>
        <div className="brand-header">
          <span className="brand-logo">{t('nav.brand')}</span>
        </div>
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
