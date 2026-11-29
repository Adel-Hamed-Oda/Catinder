import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/useLanguage';

function WireframeGlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h19" />
      <path d="M4.2 7.5h15.6" />
      <path d="M4.2 16.5h15.6" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9.5" />
    </svg>
  );
}

export default function LanguageSwitcher() {
  const { lang, setLang, t, languages } = useLanguage();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function handleOutsideClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="lang-switcher" ref={wrapperRef}>
      <button
        type="button"
        className="lang-btn"
        aria-label={t('lang.buttonAriaLabel')}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <WireframeGlobeIcon />
        <span className="lang-code">{lang.toUpperCase()}</span>
      </button>

      {open && (
        <div className="lang-menu" role="menu">
          {languages.map((item) => (
            <button
              key={item.code}
              type="button"
              role="menuitem"
              className={`lang-menu-item${lang === item.code ? ' active' : ''}`}
              onClick={() => {
                setLang(item.code);
                setOpen(false);
              }}
            >
              <span>{t(item.labelKey)}</span>
              {lang === item.code && <span>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
