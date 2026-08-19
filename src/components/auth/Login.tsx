import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../ui';
import { supabase } from '../../lib/supabaseClient';
import { Shield, Key, Sparkles, AlertCircle, ArrowRight, UserCheck, Mail } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { role: 'Super Admin', email: 'superadmin@dgfaiseo.com', password: 'Demo@12345', actualRole: 'superAdmin', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  { role: 'Agency Owner', email: 'blackstar.p@gmail.com', password: 'Demo@12345', actualRole: 'owner', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  { role: 'SEO Staff', email: 'seostaff@dgfaiseo.com', password: 'Demo@12345', actualRole: 'staff', color: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
  { role: 'Client', email: 'client@dgfaiseo.com', password: 'Demo@12345', actualRole: 'client', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' }
];

export default function Login({ onLogin }: { onLogin: (role: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otpSentMessage, setOtpSentMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestOtp = async (emailStr: string) => {
    const targetEmail = (emailStr || email).trim().toLowerCase();
    if (!targetEmail) {
      setError("Please enter your email address first.");
      return;
    }
    setLoading(true);
    setError(null);
    setOtpSentMessage(null);
    try {
      if (supabase) {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: targetEmail,
          options: {
            shouldCreateUser: true,
          }
        });
        if (otpError) {
          setError(otpError.message);
        } else {
          setShowOtpInput(true);
          setEmail(targetEmail);
          setOtpSentMessage(`A standard 6-digit login code has been sent to ${targetEmail}. Please check your inbox and enter it below.`);
        }
      } else {
        setError("Supabase client is not initialized.");
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = otpCode.trim();
    if (!cleanEmail || !cleanCode) {
      setError("Please ensure both email and verification code are specified.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (supabase) {
        const { data, error: verifyError } = await supabase.auth.verifyOtp({
          email: cleanEmail,
          token: cleanCode,
          type: 'email'
        });

        if (verifyError) {
          setError(verifyError.message);
          setLoading(false);
          return;
        }

        const role = data.user?.user_metadata?.role || 'owner';
        localStorage.setItem('dgf_show_welcome_toast', 'true');
        localStorage.setItem('dgf_logged_in_user', data.user?.email || cleanEmail);
        onLogin(role);
        navigate('/website-optimizer');
      } else {
        setError("Supabase client is not initialized.");
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to verify verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (emailStr: string, passwordStr: string) => {
    setEmail(emailStr);
    setPassword(passwordStr);
    setError(null);
    setLoading(true);
    try {
      if (supabase) {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: emailStr,
          password: passwordStr,
        });

        if (signInError) {
          setError(signInError.message);
          return;
        }

        const role = data.user?.user_metadata?.role || 'owner';
        localStorage.setItem('dgf_show_welcome_toast', 'true');
        localStorage.setItem('dgf_logged_in_user', emailStr);
        onLogin(role);
        navigate('/website-optimizer');
      } else {
        setError("Supabase client is not initialized.");
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const lowerEmail = email.toLowerCase().trim();
    const cleanPassword = password.trim();

    try {
      if (supabase) {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: lowerEmail,
          password: cleanPassword,
        });

        if (signInError) {
          setError(signInError.message);
          setLoading(false);
          return;
        }

        const role = data.user?.user_metadata?.role || 'owner';
        localStorage.setItem('dgf_show_welcome_toast', 'true');
        localStorage.setItem('dgf_logged_in_user', lowerEmail);
        onLogin(role);
        navigate('/website-optimizer');
      } else {
        setError("Supabase client is not initialized.");
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }

  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#09090B] p-4 font-sans text-neutral-200 selection:bg-primary-blue/30 selection:text-white">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 text-primary-blue mb-2 shadow-inner">
            <Shield className="w-6 h-6 text-[#1A8FFF]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">DGF AI SEO Portal</h1>
          <p className="text-sm text-neutral-400">Sign in to manage and optimize your website rankings.</p>
        </div>

        <Card className="w-full bg-[#121214] border border-neutral-800 rounded-3xl p-8 shadow-2xl space-y-6">
          {error && (
            <div className="bg-red-500/10 text-red-400 p-4 rounded-2xl text-xs border border-red-500/20 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Authentication Failure</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {error && error.includes('Email not confirmed') && (
            <div className="bg-[#1A8FFF]/10 text-[#1A8FFF] p-4 rounded-2xl text-xs border border-[#1A8FFF]/20 flex flex-col gap-2">
              <p className="font-semibold">Instant OTP Access Alternative</p>
              <p>Your Supabase email is registered but needs email confirmation. You can log in instantly by receiving a 6-digit confirmation code in your inbox instead of entering a password.</p>
              <button 
                type="button" 
                onClick={() => handleRequestOtp(email)}
                className="bg-[#1A8FFF] text-white py-2 px-4 rounded-xl font-semibold hover:bg-opacity-90 active:scale-[0.98] transition-all self-start"
                disabled={loading}
              >
                {loading ? 'Sending Code...' : `Send 6-Digit Code to ${email || 'your email'}`}
              </button>
            </div>
          )}

          {otpSentMessage && (
            <div className="bg-emerald-500/10 text-emerald-400 p-4 rounded-2xl text-xs border border-emerald-500/20 flex items-start gap-3">
              <Mail className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Verification Code Sent</p>
                <p>{otpSentMessage}</p>
              </div>
            </div>
          )}

          {showOtpInput ? (
            <form className="space-y-4" onSubmit={handleVerifyOtp}>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400 ml-1">Email address</label>
                <input
                  type="email"
                  className="w-full p-4 rounded-2xl bg-neutral-900/50 border border-neutral-800 text-white focus:outline-none transition-all text-sm"
                  value={email}
                  disabled={true}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400 ml-1">6-Digit Verification Code</label>
                <input
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  className="w-full p-4 rounded-2xl bg-neutral-900/50 border border-neutral-800 text-white placeholder-neutral-600 text-center tracking-widest text-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#1A8FFF] transition-all"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#1A8FFF] text-white py-4 rounded-2xl font-semibold hover:bg-opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 text-sm shadow-lg shadow-blue-500/10"
                disabled={loading}
              >
                {loading ? 'Verifying Code...' : 'Verify & Log In'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowOtpInput(false);
                  setOtpSentMessage(null);
                }}
                className="w-full text-center text-xs text-neutral-500 hover:text-neutral-400 transition-colors"
                disabled={loading}
              >
                Back to Password Login
              </button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-400 ml-1">Email address</label>
                <input
                  type="email"
                  placeholder="admin@dgfaiseo.com"
                  className="w-full p-4 rounded-2xl bg-neutral-900/50 border border-neutral-800 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-[#1A8FFF] focus:border-transparent transition-all text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-xs font-semibold text-neutral-400">Password</label>
                  <button
                    type="button"
                    onClick={() => handleRequestOtp(email)}
                    className="text-xs text-[#1A8FFF] hover:underline"
                    disabled={loading}
                  >
                    Use One-Time Code
                  </button>
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full p-4 rounded-2xl bg-neutral-900/50 border border-neutral-800 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-[#1A8FFF] focus:border-transparent transition-all text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#1A8FFF] text-white py-4 rounded-2xl font-semibold hover:bg-opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 text-sm shadow-lg shadow-blue-500/10"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Sign In'}
              </button>
            </form>
          )}

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-neutral-800"></div>
            <span className="flex-shrink mx-4 text-[11px] text-neutral-500 uppercase tracking-widest font-semibold font-mono">Demo Admin Logs</span>
            <div className="flex-grow border-t border-neutral-800"></div>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] text-neutral-400 text-center leading-relaxed">
              Select an account below for <strong className="text-white">one-click instant login</strong> and full administrative privileges.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => handleQuickLogin(acc.email, acc.password)}
                  className={`p-3 rounded-2xl border text-left transition-all hover:bg-neutral-900/80 active:scale-[0.97] group space-y-1 ${acc.color}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wide uppercase">{acc.role}</span>
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-[10px] text-neutral-400 truncate font-mono">{acc.email}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 text-center">
            <p className="text-sm text-neutral-500">
              Don't have an account?{' '}
              <button 
                onClick={() => navigate('/register')}
                className="text-[#1A8FFF] font-bold hover:underline"
              >
                Create Account
              </button>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

