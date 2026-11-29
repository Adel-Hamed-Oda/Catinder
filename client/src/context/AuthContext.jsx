import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { apiFetch } from '../api/client';
import { translateCurrent } from '../i18n/useLanguage';
import { AuthContext } from './useAuth';

const ACTIVE_CAT_STORAGE_KEY = 'catinder_active_cat_id';

function buildCatFormData(catData, imageFile, removeImage = false) {
  const formData = new FormData();
  formData.append('name', catData.name ?? '');
  formData.append('gender', catData.gender ?? '');
  formData.append('species', catData.species ?? '');
  formData.append('age', String(catData.age ?? 0));
  formData.append('domestication', catData.domestication ?? '');
  formData.append('vibe', catData.vibe ?? '');
  formData.append('lookingFor', catData.lookingFor ?? '');
  formData.append('expenditure', String(catData.expenditure ?? 50));
  formData.append('bio', catData.bio ?? '');

  if (imageFile) {
    formData.append('image', imageFile);
  }
  if (removeImage) {
    formData.append('removeImage', 'true');
  }
  return formData;
}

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
  const [myCats, setMyCats] = useState([]);
  const [activeCatId, setActiveCatId] = useState(() =>
    localStorage.getItem(ACTIVE_CAT_STORAGE_KEY)
  );
  const [loadingCat, setLoadingCat] = useState(() =>
    Boolean(localStorage.getItem('catinder_token'))
  );

  const selectActiveCat = useCallback((catId) => {
    if (catId) {
      localStorage.setItem(ACTIVE_CAT_STORAGE_KEY, catId);
    } else {
      localStorage.removeItem(ACTIVE_CAT_STORAGE_KEY);
    }
    setActiveCatId(catId || null);
  }, []);

  useEffect(() => {
    if (!token) return undefined;

    let active = true;
    apiFetch('/cats/mine')
      .then((cats) => {
        if (!active) return;
        const list = Array.isArray(cats) ? cats : [];
        setMyCats(list);
        setActiveCatId((prevId) => {
          const stillExists = list.some((c) => c._id === prevId);
          const nextId = stillExists ? prevId : list[0]?._id || null;
          if (nextId) {
            localStorage.setItem(ACTIVE_CAT_STORAGE_KEY, nextId);
          } else {
            localStorage.removeItem(ACTIVE_CAT_STORAGE_KEY);
          }
          return nextId;
        });
      })
      .catch((err) => {
        if (!active) return;
        setMyCats([]);
        if (err.status === 401) {
          localStorage.removeItem('catinder_token');
          localStorage.removeItem('catinder_user');
          localStorage.removeItem(ACTIVE_CAT_STORAGE_KEY);
          setToken(null);
          setUser(null);
        }
        toast.error(
          err.message ? err.message : translateCurrent('errors.loadProfileFailed')
        );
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

    if (Array.isArray(data.cats)) {
      setMyCats(data.cats);
      selectActiveCat(data.cats[0]?._id || null);
      setLoadingCat(false);
    } else {
      setLoadingCat(true);
    }
    setToken(data.token);
    setUser(data.user);
  }

  async function register(username, password, catData, imageFile = null) {
    let body;
    if (imageFile) {
      body = new FormData();
      body.append('username', username);
      body.append('password', password);
      body.append('cat', JSON.stringify(catData));
      body.append('image', imageFile);
    } else {
      body = JSON.stringify({ username, password, cat: catData });
    }

    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body,
    });
    localStorage.setItem('catinder_token', data.token);
    localStorage.setItem('catinder_user', JSON.stringify(data.user));

    const initialCats = Array.isArray(data.cats)
      ? data.cats
      : data.cat
        ? [data.cat]
        : [];
    setMyCats(initialCats);
    selectActiveCat(initialCats[0]?._id || null);
    setLoadingCat(false);
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem('catinder_token');
    localStorage.removeItem('catinder_user');
    localStorage.removeItem(ACTIVE_CAT_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setMyCats([]);
    setActiveCatId(null);
    setLoadingCat(false);
  }

  async function addCat(catData, imageFile = null) {
    const body = imageFile
      ? buildCatFormData(catData, imageFile)
      : JSON.stringify(catData);

    const createdCat = await apiFetch('/cats', {
      method: 'POST',
      body,
    });
    setMyCats((prev) => [...prev, createdCat]);
    selectActiveCat(createdCat._id);
    return createdCat;
  }

  async function updateCat(
    catId,
    catData,
    { imageFile = null, removeImage = false } = {}
  ) {
    const body =
      imageFile || removeImage
        ? buildCatFormData(catData, imageFile, removeImage)
        : JSON.stringify(catData);

    const updatedCat = await apiFetch(`/cats/${catId}`, {
      method: 'PUT',
      body,
    });
    setMyCats((prev) =>
      prev.map((c) => (c._id === updatedCat._id ? updatedCat : c))
    );
    return updatedCat;
  }

  async function deleteCat(catId) {
    await apiFetch(`/cats/${catId}`, {
      method: 'DELETE',
    });
    setMyCats((prev) => {
      const remaining = prev.filter((c) => c._id !== catId);
      setActiveCatId((prevActive) => {
        if (prevActive !== catId) return prevActive;
        const nextId = remaining[0]?._id || null;
        if (nextId) {
          localStorage.setItem(ACTIVE_CAT_STORAGE_KEY, nextId);
        } else {
          localStorage.removeItem(ACTIVE_CAT_STORAGE_KEY);
        }
        return nextId;
      });
      return remaining;
    });
  }

  const myCat =
    myCats.find((c) => c._id === activeCatId) || myCats[0] || null;

  async function saveMyCat(catData, imageFile = null) {
    if (myCat) {
      return updateCat(myCat._id, catData, { imageFile });
    }
    return addCat(catData, imageFile);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        myCats,
        myCat,
        activeCatId: myCat?._id || null,
        selectActiveCat,
        loadingCat,
        login,
        register,
        logout,
        addCat,
        updateCat,
        deleteCat,
        saveMyCat,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
