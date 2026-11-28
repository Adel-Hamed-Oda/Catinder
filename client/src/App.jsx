import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CatStepSpawner from './components/CatStepSpawner';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import AuthPage from './pages/AuthPage';
import MatchesPage from './pages/MatchesPage';
import ProfilePage from './pages/ProfilePage';
import SwipePage from './pages/SwipePage';

function AppRoutes() {
  const { user, myCat, loadingCat } = useAuth();

  if (loadingCat) {
    return <p className="empty-state">Waking up the cats... 🐾</p>;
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

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CatStepSpawner />
        <div className="app-shell">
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
          theme="light"
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
