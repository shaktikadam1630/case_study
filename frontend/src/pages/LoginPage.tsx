import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import { ApiClientError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import './login.css';

export function LoginPage() {
  const navigate = useNavigate();
  const { setToken, refreshMe, state } = useAuth();

  const [email, setEmail] = useState('admin@erpcrm.com');
  const [password, setPassword] = useState('password');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAlreadyAuthed = state.status === 'authenticated';

  const canSubmit = useMemo(() => {
    if (isSubmitting) return false;
    if (!email.trim() || !password.trim()) return false;
    return true;
  }, [email, isSubmitting, password]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await login({ email, password });
      setToken(result.token);
      await refreshMe();
      navigate('/', { replace: true });
    } catch (err: unknown) {
      if (err instanceof ApiClientError) setError(err.message);
      else setError('Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAlreadyAuthed) {
    navigate('/', { replace: true });
    return null;
  }

  return (
    <div className="loginPage">
      <div className="loginCard">
        <h1 className="loginTitle">Mini ERP + CRM</h1>
        <p className="loginSubtitle">Sign in to continue</p>

        <form onSubmit={onSubmit} className="loginForm">
          <label className="loginLabel">
            Email
            <input className="loginInput" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </label>

          <label className="loginLabel">
            Password
            <input
              className="loginInput"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>

          {error ? <div className="loginError">{error}</div> : null}

          <button className="loginButton" type="submit" disabled={!canSubmit}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>

          <div className="loginHint">
            Default seed: <code>admin@erpcrm.com</code>
          </div>
        </form>
      </div>
    </div>
  );
}

