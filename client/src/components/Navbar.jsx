import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';
import LanguageSwitcher from './LanguageSwitcher';
import LogoutButton from './LogoutButton';
import ThemeToggle from './ThemeToggle';

const REVEAL_TOP_PX = 56;
const ACTIVE_BUFFER_PX = 16;

export default function Navbar() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const barRef = useRef(null);
  const mouseRef = useRef({ x: -1, y: 9999, insideWindow: false });

  // Track live mouse coordinates across the entire window at all times
  useEffect(() => {
    function updatePosition(e) {
      mouseRef.current = {
        x: e.clientX,
        y: e.clientY,
        insideWindow: true,
      };
    }

    function handleWindowLeave(e) {
      if (!e.relatedTarget) {
        mouseRef.current = {
          ...mouseRef.current,
          insideWindow: false,
        };
      }
    }

    window.addEventListener('pointermove', updatePosition, { passive: true });
    window.addEventListener('mousemove', updatePosition, { passive: true });
    window.addEventListener('mouseover', updatePosition, { passive: true });
    document.addEventListener('mouseout', handleWindowLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', updatePosition);
      window.removeEventListener('mousemove', updatePosition);
      window.removeEventListener('mouseover', updatePosition);
      document.removeEventListener('mouseout', handleWindowLeave);
    };
  }, []);

  // Continuously check mouse position on every animation frame for instant accuracy
  useEffect(() => {
    if (!user) return undefined;

    let rafId = null;

    function checkHoverPosition() {
      const barEl = barRef.current;
      const hasOpenPopover = Boolean(
        barEl?.querySelector('[aria-expanded="true"]')
      );

      let nextVisible = false;

      if (hasOpenPopover) {
        nextVisible = true;
      } else if (mouseRef.current.insideWindow) {
        const { y } = mouseRef.current;

        if (visibleRef.current && barEl) {
          const rect = barEl.getBoundingClientRect();
          const activeBottom = Math.max(REVEAL_TOP_PX, rect.bottom) + ACTIVE_BUFFER_PX;
          nextVisible = y >= 0 && y <= activeBottom;
        } else {
          nextVisible = y >= 0 && y <= REVEAL_TOP_PX;
        }
      }

      if (nextVisible !== visibleRef.current) {
        visibleRef.current = nextVisible;
        setVisible(nextVisible);
      }

      rafId = window.requestAnimationFrame(checkHoverPosition);
    }

    rafId = window.requestAnimationFrame(checkHoverPosition);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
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
