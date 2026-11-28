import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="brand-logo">🐾 Catinder</span>
        {user && (
          <button type="button" className="btn-ghost" onClick={logout}>
            Logout (@{user.username})
          </button>
        )}
      </div>

      {user && (
        <nav className="navbar-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Swipe 🐾
          </NavLink>
          <NavLink to="/matches" className={({ isActive }) => (isActive ? 'active' : '')}>
            Matches ❤️
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : '')}>
            My Cat 🐱
          </NavLink>
        </nav>
      )}
    </header>
  );
}
