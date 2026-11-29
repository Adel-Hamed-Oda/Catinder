import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';
import LanguageSwitcher from './LanguageSwitcher';
import LogoutButton from './LogoutButton';
import ThemeToggle from './ThemeToggle';

const REVEAL_ZONE_PX = 76;
const HIDE_ZONE_PX = 105;
const HIDE_DELAY_MS = 260;

export default function Navbar() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  const [visible, setVisible] = useState(true);
  const barRef = useRef(null);
  const hoveringBarRef = useRef(false);
  const hideTimerRef = useRef(null);

  // Briefly reveal navbar on initial login, then auto-hide until cursor nears top
  useEffect(() => {
    if (!user) return undefined;

    const initialTimer = setTimeout(() => {
      const hasOpenMenu = Boolean(
        barRef.current?.querySelector('[aria-expanded="true"]')
      );
      if (!hoveringBarRef.current && !hasOpenMenu) {
        setVisible(false);
      }
    }, 1400);

    return () => clearTimeout(initialTimer);
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;

    function clearHideTimer() {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    }

    function scheduleHide() {
      clearHideTimer();
      hideTimerRef.current = setTimeout(() => {
        const hasOpenMenu = Boolean(
          barRef.current?.querySelector('[aria-expanded="true"]')
        );
        if (!hoveringBarRef.current && !hasOpenMenu) {
          setVisible(false);
        }
      }, HIDE_DELAY_MS);
    }

    function handleMouseMove(e) {
      if (e.clientY <= REVEAL_ZONE_PX || hoveringBarRef.current) {
        clearHideTimer();
        setVisible(true);
      } else if (e.clientY > HIDE_ZONE_PX) {
        scheduleHide();
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearHideTimer();
    };
  }, [user]);

  if (!user) {
    return (
      <div className="top-right-controls">
        <ThemeToggle />
        <LanguageSwitcher />
      </div>
    );
  }

  const isHomeActive =
    location.pathname === '/' || location.pathname.startsWith('/matches');

  return (
    <>
      <div
        className={`navbar-peek-indicator${visible ? ' hidden' : ''}`}
        aria-hidden="true"
      />
      <header
        ref={barRef}
        className={`auto-navbar${visible ? ' is-visible' : ''}`}
        onMouseEnter={() => {
          hoveringBarRef.current = true;
          if (hideTimerRef.current) {
            clearTimeout(hideTimerRef.current);
            hideTimerRef.current = null;
          }
          setVisible(true);
        }}
        onMouseLeave={() => {
          hoveringBarRef.current = false;
        }}
      >
        <div className="auto-navbar-inner">
          <nav className="navbar-links">
            <NavLink to="/" className={isHomeActive ? 'active' : ''}>
              {t('nav.home')}
            </NavLink>
            <NavLink
              to="/cats"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {t('nav.cats')}
            </NavLink>
          </nav>

          <div className="auto-navbar-controls">
            <LogoutButton />
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>
      </header>
    </>
  );
}
