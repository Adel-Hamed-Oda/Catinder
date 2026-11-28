import { useState } from 'react';
import { useAuth } from '../context/useAuth';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isRegister) {
        await register(username.trim(), password);
      } else {
        await login(username.trim(), password);
      }
    } catch (err) {
      setError(err.message || 'Could not reach the server. Is the backend running?');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel auth-box">
      <h1 className="auth-title">{isRegister ? 'Join Catinder 🐾' : 'Welcome Back'}</h1>
      <p className="subtitle">
        {isRegister
          ? 'Create an account to set up your cat profile.'
          : 'Log in to find purr-fect matches for your cat.'}
      </p>

      {error && <p className="alert-error">{error}</p>}

      <form onSubmit={handleSubmit} className="form-stack">
        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. catlover99"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Loading...' : isRegister ? 'Sign Up' : 'Log In'}
        </button>
      </form>

      <button
        type="button"
        className="btn-link"
        onClick={() => {
          setIsRegister((prev) => !prev);
          setError('');
        }}
      >
        {isRegister
          ? 'Already have an account? Log in'
          : "Don't have an account yet? Sign up"}
      </button>
    </section>
  );
}
