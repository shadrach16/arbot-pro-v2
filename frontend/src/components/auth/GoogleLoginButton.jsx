/**
 * Google Login Button - Arbbot Pro
 * 
 * Professional Google Identity Services button with fallback styling.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Inline SVG for Google logo
const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" width="20" height="20">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export default function GoogleLoginButton({
  onSuccess,
  onError,
  text = 'continue_with',
  theme = 'outline',
  size = 'large',
  width = 320,
  disabled = false,
}) {
  const buttonRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [useCustomButton, setUseCustomButton] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  const handleCallback = useCallback((response) => {
    setIsLoading(false);
    if (response?.credential) {
      onSuccessRef.current?.(response.credential);
    } else {
      onErrorRef.current?.(new Error('Google login failed: no credential received'));
    }
  }, []);

  useEffect(() => {
    if (!clientId) {
      setUseCustomButton(true);
      return;
    }

    if (!buttonRef.current) return;

    const initializeButton = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) {
        // Retry after a short delay
        setTimeout(initializeButton, 500);
        return;
      }

      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCallback,
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        // Clear the container
        buttonRef.current.innerHTML = '';
        
        // Render the button
        window.google.accounts.id.renderButton(buttonRef.current, {
          theme: theme === 'outline' ? 'outline' : 'filled_blue',
          size,
          text,
          width: typeof width === 'number' ? width : 320,
          shape: 'rectangular',
          logo_alignment: 'left',
        });

        setReady(true);
        setUseCustomButton(false);
      } catch (error) {
        console.error('Failed to initialize Google button:', error);
        setUseCustomButton(true);
      }
    };

    // Check if Google script is already loaded
    if (window.google?.accounts?.id) {
      initializeButton();
      return;
    }

    // Check for existing script
    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    
    if (existingScript) {
      existingScript.addEventListener('load', initializeButton);
      // If script is already loaded but google not available yet
      if (existingScript.getAttribute('data-loaded') === 'true') {
        setTimeout(initializeButton, 100);
      }
      return () => {
        existingScript.removeEventListener('load', initializeButton);
      };
    }

    // Create and load the script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-loaded', 'false');
    
    script.onload = () => {
      script.setAttribute('data-loaded', 'true');
      initializeButton();
    };
    
    script.onerror = (err) => {
      console.error('Failed to load Google script:', err);
      setUseCustomButton(true);
      onErrorRef.current?.(new Error('Failed to load Google Sign-In'));
    };
    
    document.head.appendChild(script);

    return () => {
      script.onload = null;
      script.onerror = null;
    };
  }, [text, theme, size, width, handleCallback]);

  // Custom button click handler (fallback)
  const handleCustomClick = () => {
    if (disabled || isLoading) return;
    
    if (!clientId) {
      onErrorRef.current?.(new Error('Google Client ID is not configured'));
      return;
    }

    setIsLoading(true);

    // Try to prompt One Tap
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          setIsLoading(false);
          onErrorRef.current?.(new Error('Google One Tap was dismissed or not available'));
        }
      });
    } else {
      setIsLoading(false);
      onErrorRef.current?.(new Error('Google Sign-In is not available'));
    }
  };

  // If no client ID, show disabled state
  if (!clientId) {
    return (
      <button
        type="button"
        disabled
        className="w-full py-3.5 bg-white/5 border border-white/10 text-gray-500 rounded-xl cursor-not-allowed flex items-center justify-center gap-3 font-medium"
      >
        <GoogleLogo />
        Google sign-in not configured
      </button>
    );
  }

  // Custom styled button (fallback when Google button fails to render)
  if (useCustomButton) {
    const buttonText = text === 'signup_with' ? 'Sign up with Google' : 'Continue with Google';
    
    return (
      <button
        type="button"
        onClick={handleCustomClick}
        disabled={disabled || isLoading}
        className="w-full py-3.5 bg-white hover:bg-gray-100 text-gray-700 rounded-xl transition-all flex items-center justify-center gap-3 font-medium shadow-sm border border-gray-200 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
        ) : (
          <GoogleLogo />
        )}
        {isLoading ? 'Connecting...' : buttonText}
      </button>
    );
  }

  // Container for the Google-rendered button
  return (
    <div className="w-full">
      <div 
        ref={buttonRef} 
        className="w-full flex justify-center [&>div]:w-full [&>div>div]:w-full"
        style={{ minHeight: size === 'large' ? 44 : 36 }}
      />
      {!ready && (
        <div className="w-full py-3.5 bg-white/5 border border-white/10 text-gray-400 rounded-xl flex items-center justify-center gap-3 font-medium animate-pulse">
          <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
          Loading Google Sign-In...
        </div>
      )}
    </div>
  );
}
