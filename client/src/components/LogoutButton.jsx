import { useCallback, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';
import Popup from './Popup';

function LogoutIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function LogoutButton() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const closePopup = useCallback(() => {
    setConfirmOpen(false);
  }, []);

  if (!user) return null;

  function handleConfirmLogout() {
    setConfirmOpen(false);
    logout();
  }

  return (
    <Popup
      open={confirmOpen}
      title={t('logoutPopup.title')}
      message={t('logoutPopup.message', { username: user.username })}
      confirmLabel={t('logoutPopup.confirm')}
      cancelLabel={t('logoutPopup.cancel')}
      onConfirm={handleConfirmLogout}
      onCancel={closePopup}
    >
      <button
        type="button"
        className="lang-btn logout-btn"
        aria-expanded={confirmOpen}
        onClick={() => setConfirmOpen((prev) => !prev)}
      >
        <LogoutIcon />
        <span>{t('nav.logoutButton')}</span>
      </button>
    </Popup>
  );
}
