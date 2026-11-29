import { useState } from 'react';
import { toast } from 'react-toastify';
import CatCreationWizard from '../components/CatCreationWizard';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../i18n/useLanguage';

export default function AuthPage() {
  const { login, register } = useAuth();
  const { t } = useLanguage();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      await login(username.trim(), password);
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.serverUnreachable'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWizardComplete({
    username: newUsername,
    password: newPassword,
    cat,
    imageFile,
  }) {
    setSubmitting(true);
    try {
      await register(newUsername, newPassword, cat, imageFile);
    } catch (err) {
      toast.error(err.message ? err.message : t('errors.serverUnreachable'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel auth-box">
      <h1 className="auth-title">
        {isRegister ? t('auth.registerTitle') : t('auth.loginTitle')}
      </h1>

      {!isRegister ? (
        <>
          <p className="subtitle">{t('auth.loginSubtitle')}</p>

          <form onSubmit={handleLoginSubmit} className="form-stack">
            <label>
              {t('auth.username')}
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>

            <label>
              {t('auth.password')}
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('common.passwordMask')}
                required
              />
            </label>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? t('common.loading') : t('auth.loginButton')}
            </button>
          </form>
        </>
      ) : (
        <CatCreationWizard
          includeAccountStep
          submitting={submitting}
          onComplete={handleWizardComplete}
        />
      )}

      <button
        type="button"
        className="btn-link"
        onClick={() => setIsRegister((prev) => !prev)}
      >
        {isRegister ? t('auth.switchToLogin') : t('auth.switchToSignup')}
      </button>
    </section>
  );
}
