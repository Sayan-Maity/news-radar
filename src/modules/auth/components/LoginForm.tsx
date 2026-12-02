import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { Input } from '@/shared/components/Input';
import { Button } from '@/shared/components/Button';
import { ENV } from '@/core/config/env';
import { captureTelemetryMessage } from '@/core/monitoring/sentry';
import { useAuthStore } from '@/store';
import { PasswordInput } from './PasswordInput';

const createDemoToken = (email: string): string => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: 'usr_editor_01',
      email,
      name: ENV.DEMO_CREDENTIALS.name,
      role: ENV.DEMO_CREDENTIALS.role,
      iat: Math.floor(Date.now() / 1000),
    })
  );
  return `${header}.${payload}.newsradar_demo_sig`;
};

export const LoginForm = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      setError('Please provide both username/email and password.');
      return;
    }

    setError(null);
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 200));

    const validEmail = ENV.DEMO_CREDENTIALS.email.toLowerCase();
    const validPassword = ENV.DEMO_CREDENTIALS.password;

    if (trimmedEmail !== validEmail || password !== validPassword) {
      captureTelemetryMessage('Failed login attempt in Newsroom portal', 'warning', {
        attemptedEmail: trimmedEmail,
      });
      setError(
        `Invalid credentials. Try ${ENV.DEMO_CREDENTIALS.email} with password ${ENV.DEMO_CREDENTIALS.password}`
      );
      setIsLoading(false);
      return;
    }

    const token = createDemoToken(ENV.DEMO_CREDENTIALS.email);
    setAuth(token, {
      id: 'usr_editor_01',
      email: ENV.DEMO_CREDENTIALS.email,
      name: ENV.DEMO_CREDENTIALS.name,
      role: ENV.DEMO_CREDENTIALS.role,
    });
    setIsLoading(false);
    navigate('/dashboard', { replace: true });
  };

  const handleQuickFill = () => {
    setEmail(ENV.DEMO_CREDENTIALS.email);
    setPassword(ENV.DEMO_CREDENTIALS.password);
    setError(null);
  };

  const handleForgotPassword = () => {
    // BUG-36: Unsafe property access on missing recovery metadata
    const hint = (ENV.DEMO_CREDENTIALS as unknown as { recovery: { hint: string } }).recovery.hint;
    setError(hint);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 w-full">
      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-2.5 p-3 rounded-sm bg-[#fdf1ef] border border-[#f2c3bb] text-[#da4933] text-xs font-medium"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <Input
        label="Username / Email"
        type="email"
        placeholder={ENV.DEMO_CREDENTIALS.email}
        helperText="Known demo credentials are displayed in the placeholders."
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <PasswordInput
        label="Password"
        placeholder={ENV.DEMO_CREDENTIALS.password}
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <Button
        type="submit"
        isLoading={isLoading}
        className="w-full py-3 rounded-sm bg-[#1f1f1f] hover:bg-[#da4933] dark:bg-[#f4f1ea] dark:text-[#141312] dark:hover:bg-[#da4933] dark:hover:text-white text-white font-semibold tracking-wide transition-colors"
      >
        <span>Sign In to Edition</span>
        {!isLoading && <ArrowRight className="h-4 w-4 ml-1.5" />}
      </Button>

      <div className="pt-4 border-t border-[#e4e0d8] dark:border-[#2e2c28] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleForgotPassword}
          className="text-xs text-[#5c5a55] dark:text-[#aba59b] hover:text-[#da4933] underline underline-offset-2"
        >
          Forgot password?
        </button>
        <button
          type="button"
          onClick={handleQuickFill}
          className="rounded-full bg-[#1f1f1f] hover:bg-[#da4933] dark:bg-[#f4f1ea] dark:text-[#141312] dark:hover:bg-[#da4933] dark:hover:text-white px-3.5 py-1.5 text-xs font-medium text-white transition-colors"
        >
          Fill Demo Login
        </button>
      </div>
    </form>
  );
};
