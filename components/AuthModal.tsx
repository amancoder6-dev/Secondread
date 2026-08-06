'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { X, Loader2, Github, CheckCircle, Lock, Mail } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

export default function AuthModal({ isOpen, onClose, initialMode = 'signin' }: AuthModalProps) {
  const { signInWithEmail, signUpWithEmail, signInWithGithub, resetPassword, user } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting(true);

    try {
      if (mode === 'signup') {
        if (password.length < 6) {
          setErrorMsg('Password must be at least 6 characters.');
          setIsSubmitting(false);
          return;
        }
        await signUpWithEmail(email, password);
        setInfoMsg('Account created successfully! You are now signed in.');
        setTimeout(() => onClose(), 1500);
      } else if (mode === 'signin') {
        await signInWithEmail(email, password);
        setInfoMsg('Signed in successfully.');
        setTimeout(() => onClose(), 1200);
      } else if (mode === 'forgot') {
        await resetPassword(email);
        setInfoMsg('Password reset link sent to your email.');
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setErrorMsg('Invalid email or password.');
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('An account with this email already exists.');
      } else {
        setErrorMsg(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGithubConnect = async () => {
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await signInWithGithub();
      setInfoMsg('GitHub connected successfully for private repo audits.');
      setTimeout(() => onClose(), 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'GitHub connection failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] max-w-md w-full p-6 sm:p-8 space-y-6 relative shadow-sm animate-entrance">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white rounded hover:bg-[#FAFAF7] dark:hover:bg-[#2A3431] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#1E6B4E] uppercase tracking-wider">
            SECONDREAD AUTHENTICATION
          </span>
          <h3 className="text-2xl font-serif font-semibold text-[#1C2321] dark:text-white">
            {mode === 'signup'
              ? 'Create your founder account'
              : mode === 'signin'
              ? 'Sign in to Secondread'
              : 'Reset your password'}
          </h3>
          <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
            {mode === 'signup'
              ? 'Access saved briefings, private repo audits, and history.'
              : mode === 'signin'
              ? 'Manage your app briefings and repo access settings.'
              : 'Enter your email to receive a password reset link.'}
          </p>
        </div>

        {/* Tab Switcher for Sign In / Sign Up */}
        {mode !== 'forgot' && (
          <div className="flex border-b border-[#E3E1DA] dark:border-[#2D3835]">
            <button
              onClick={() => { setMode('signin'); setErrorMsg(''); }}
              className={`flex-1 py-2 text-sm font-semibold text-center border-b-2 transition-colors cursor-pointer ${
                mode === 'signin'
                  ? 'border-[#1E6B4E] text-[#1E6B4E]'
                  : 'border-transparent text-[#5C6663] hover:text-[#1C2321] dark:text-[#A3B2AE] dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('signup'); setErrorMsg(''); }}
              className={`flex-1 py-2 text-sm font-semibold text-center border-b-2 transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'border-[#1E6B4E] text-[#1E6B4E]'
                  : 'border-transparent text-[#5C6663] hover:text-[#1C2321] dark:text-[#A3B2AE] dark:hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Info or Success message */}
        {infoMsg && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-[6px] flex items-center gap-2 text-sm text-[#1E6B4E] dark:text-emerald-400">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-[6px] text-sm text-red-600 dark:text-red-400">
            {errorMsg}
          </div>
        )}

        {/* GitHub OAuth Button for Private Repos */}
        <div className="space-y-3">
          <button
            onClick={handleGithubConnect}
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-[#1C2321] hover:bg-[#2A3431] dark:bg-[#2D3835] dark:hover:bg-[#3D4B47] text-white font-medium text-sm rounded-[6px] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-75"
          >
            <Github className="w-4 h-4" />
            <span>Connect GitHub (for Private Repos)</span>
          </button>

          <div className="relative flex items-center justify-center my-3">
            <div className="border-t border-[#E3E1DA] dark:border-[#2D3835] w-full" />
            <span className="bg-white dark:bg-[#1E2523] px-3 text-xs text-[#5C6663] font-medium absolute">
              or use email
            </span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#1C2321] dark:text-[#E3E1DA] mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-[#5C6663]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@company.com"
                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-[#1C2321] dark:text-white placeholder-[#5C6663] text-sm focus:outline-none focus:border-[#1E6B4E]"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-[#1C2321] dark:text-[#E3E1DA]">
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs text-[#1E6B4E] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-[#5C6663]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-[#1C2321] dark:text-white placeholder-[#5C6663] text-sm focus:outline-none focus:border-[#1E6B4E]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-2.5 text-sm cursor-pointer disabled:opacity-75 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : mode === 'signup' ? (
              'Create Founder Account'
            ) : mode === 'signin' ? (
              'Sign In'
            ) : (
              'Send Reset Link'
            )}
          </button>
        </form>

        {mode === 'forgot' && (
          <div className="text-center pt-2">
            <button
              onClick={() => setMode('signin')}
              className="text-xs text-[#1E6B4E] hover:underline cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
