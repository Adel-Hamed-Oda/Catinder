import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';
import MatchesPage from './MatchesPage';
import SwipePage from './SwipePage';

export default function HomePage({ tab = 'swiping' }) {
  const { myCats, myCat, selectActiveCat } = useAuth();
  const { t } = useLanguage();

  if (!myCat) return null;

  return (
    <div className="home-view">
      <div className="home-toolbar">
        <div className="home-subtabs" role="tablist">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `home-subtab${isActive ? ' active' : ''}`}
          >
            {t('home.swipingTab')}
          </NavLink>
          <NavLink
            to="/matches"
            className={({ isActive }) => `home-subtab${isActive ? ' active' : ''}`}
          >
            {t('home.matchesTab')}
          </NavLink>
        </div>

        {myCats.length > 1 && (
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

      {tab === 'matches' ? (
        <MatchesPage key={myCat._id} />
      ) : (
        <SwipePage key={myCat._id} />
      )}
    </div>
  );
}
