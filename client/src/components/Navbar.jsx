import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';

export default function Navbar() {
  const { user, myCats, myCat, selectActiveCat } = useAuth();
  const { t } = useLanguage();

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="brand-logo">{t('nav.brand')}</span>

        {user && myCats.length > 1 && myCat && (
          <label className="active-cat-switcher">
            <span>{t('nav.swipingAs')}</span>
            <select
              value={myCat._id}
              onChange={(e) => selectActiveCat(e.target.value)}
              className="active-cat-select"
            >
              {myCats.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  🐱 {cat.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {user && (
        <nav className="navbar-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            {t('nav.swipe')}
          </NavLink>
          <NavLink to="/matches" className={({ isActive }) => (isActive ? 'active' : '')}>
            {t('nav.matches')}
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : '')}>
            {t('nav.myCat')}
          </NavLink>
        </nav>
      )}
    </header>
  );
}
