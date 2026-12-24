'use client';

import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGoogle } from '@fortawesome/free-brands-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTheme } from '@/context/ThemeContext';

const GOOGLE_SCRIPT_ID = 'google-identity-services-sdk';

export default function GoogleSignInButton({ role = 'user', onSuccess, label = 'Continue with Google' }) {
  const buttonRef = useRef(null);
  const { loginWithGoogle } = useAuth();
  const toast = useToast();
  const { isDark } = useTheme();
  const [sdkReady, setSdkReady] = useState(false);
  const [busy, setBusy] = useState(false);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  useEffect(() => {
    if (!clientId) return undefined;

    const existing = document.getElementById(GOOGLE_SCRIPT_ID);
    if (existing) {
      if (window.google?.accounts?.id) setSdkReady(true);
      else existing.addEventListener('load', () => setSdkReady(true), { once: true });
      return undefined;
    }

    const script = document.createElement('script');
    script.id = GOOGLE_SCRIPT_ID;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => setSdkReady(true);
    document.head.appendChild(script);
    return undefined;
  }, [clientId]);

  useEffect(() => {
    if (!clientId || !sdkReady || !buttonRef.current || !window.google?.accounts?.id) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        if (!response?.credential) return;
        setBusy(true);
        try {
          const user = await loginWithGoogle(response.credential, role);
          if (onSuccess) onSuccess(user);
        } catch (err) {
          toast.error(err.message || 'Google sign-in failed.');
        } finally {
          setBusy(false);
        }
      },
    });

    buttonRef.current.innerHTML = '';
    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: isDark ? 'filled_black' : 'outline',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      width: 340,
    });
  }, [clientId, sdkReady, isDark, loginWithGoogle, role, onSuccess, toast]);

  if (clientId && sdkReady) {
    return (
      <div className="flex w-full flex-col items-center">
        <div ref={buttonRef} className={busy ? 'pointer-events-none opacity-60' : ''} />
      </div>
    );
  }

  // Fallback styled button when GOOGLE_CLIENT_ID is not yet configured in .env
  return (
    <button
      type="button"
      onClick={() => {
        toast.warning(
          'Add NEXT_PUBLIC_GOOGLE_CLIENT_ID (client) & GOOGLE_CLIENT_ID (server) from Google Cloud Console to enable live Gmail login.',
          { title: 'Google OAuth Setup Required', duration: 6000 }
        );
      }}
      className="flex w-full items-center justify-center gap-2.5 rounded-full border border-editorial-border bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:shadow dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:hover:border-neutral-400"
    >
      <FontAwesomeIcon icon={faGoogle} className="h-4 w-4 text-red-500" />
      <span>{label}</span>
    </button>
  );
}
