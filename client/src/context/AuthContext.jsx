import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { apiFetch } from '../api/client';
import { translateCurrent } from '../i18n/useLanguage';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('catinder_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('catinder_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [myCat, setMyCat] = useState(null);
  const [loadingCat, setLoadingCat] = useState(() =>
    Boolean(localStorage.getItem('catinder_token'))
  );

  useEffect(() => {
    if (!token) return;

    let active = true;
    apiFetch('/cats/me')
      .then((cat) => {
        if (active) setMyCat(cat || null);
      })
      .catch((err) => {
        if (!active) return;
        setMyCat(null);
        if (err.status === 401) {
          localStorage.removeItem('catinder_token');
          localStorage.removeItem('catinder_user');
          setToken(null);
          setUser(null);
        }
        toast.error(err.message ? err.message : translateCurrent('errors.loadProfileFailed'));
      })
      .finally(() => {
        if (active) setLoadingCat(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function login(username, password) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    localStorage.setItem('catinder_token', data.token);
    localStorage.setItem('catinder_user', JSON.stringify(data.user));
    if ('cat' in data) {
      setMyCat(data.cat || null);
      setLoadingCat(false);
    } else {
      setLoadingCat(true);
    }
    setToken(data.token);
    setUser(data.user);
  }

  async function register(username, password, catData) {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, cat: catData }),
    });
    localStorage.setItem('catinder_token', data.token);
    localStorage.setItem('catinder_user', JSON.stringify(data.user));
    setMyCat(data.cat || null);
    setLoadingCat(false);
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem('catinder_token');
    localStorage.removeItem('catinder_user');
    setToken(null);
    setUser(null);
    setMyCat(null);
    setLoadingCat(false);
  }

  async function saveMyCat(catData) {
    const savedCat = await apiFetch('/cats/me', {
      method: 'PUT',
      body: JSON.stringify(catData),
    });
    setMyCat(savedCat);
    return savedCat;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        myCat,
        loadingCat,
        login,
        register,
        logout,
        saveMyCat,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
