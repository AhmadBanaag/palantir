import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { loginAdmin, requestBrowserLocation } from '../utils/adminAuth';

interface AdminLoginModalProps {
  onSuccess: () => void;
  onClose?: () => void;
  standalone?: boolean;
}

export function AdminLoginModal({
  onSuccess,
  onClose,
  standalone = false,
}: AdminLoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'locating' | 'signing_in'>('idle');
  const [error, setError] = useState<string | null>(null);
  const usernameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    usernameRef.current?.focus();
    if (!onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle') return;
    setError(null);
    setPhase('locating');

    const loc = await requestBrowserLocation();
    if (!loc.ok) {
      setPhase('idle');
      setError(loc.error);
      return;
    }

    setPhase('signing_in');
    const result = await loginAdmin(username, password, loc.geo);
    setPhase('idle');

    if (!result.ok) {
      setError(result.error ?? 'Invalid credentials.');
      return;
    }

    onSuccess();
  };

  const busy = phase !== 'idle';

  const card = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-heading"
      className="w-full max-w-sm overflow-hidden rounded-lg border border-[#242830] bg-[#121418] shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
    >
      <div className="flex items-center justify-between border-b border-[#242830] bg-[#16191F] px-5 py-3.5">
        <h2
          id="admin-login-heading"
          className="font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] uppercase text-[#EAE6DC]"
        >
          Admin Login
        </h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login"
            className="cursor-pointer rounded border border-[#242830] p-1 text-[#85837B] hover:text-[#EAE6DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-5">
        <div>
          <label
            htmlFor="admin-username"
            className="mb-1.5 block font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#85837B]"
          >
            Username
          </label>
          <input
            ref={usernameRef}
            id="admin-username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (error) setError(null);
            }}
            className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#85837B]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] py-2 pr-9 pl-3 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-[#85837B] hover:text-[#EAE6DC]"
            >
              {showPassword ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="font-[family-name:var(--font-mono)] text-xs text-[#E07A6D]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full cursor-pointer rounded-md border border-[#D4AF37]/60 bg-[#D4AF37]/15 py-2 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] hover:bg-[#D4AF37]/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {phase === 'locating'
            ? 'Verifying location...'
            : phase === 'signing_in'
              ? 'Signing in...'
              : 'Sign In'}
        </button>

        <p className="text-center font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#85837B]">
          Location permission required
        </p>
      </form>
    </div>
  );

  if (standalone) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#0B0C0E] p-4 text-[#EAE6DC]">
        <div
          aria-hidden="true"
          className="obsidian-vignette pointer-events-none fixed inset-0 z-0"
        />
        <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-0" />
        <div className="relative z-10 w-full max-w-sm">{card}</div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050608]/80 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      {card}
    </div>
  );
}
