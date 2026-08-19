import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { Card } from '../ui';
import { Mail, ArrowRight, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (resetError) throw resetError;
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 bg-gradient-to-br from-background to-soft-gray">
      <Card className="w-full max-w-md p-8 shadow-2xl border-none bg-card/80 backdrop-blur-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-primary-blue/10 text-primary-blue mb-4">
            <Mail size={32} />
          </div>
          <h1 className="text-3xl font-bold text-text-main">Forgot Password</h1>
          <p className="text-text-sub mt-2">Enter your email to receive a reset link</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {success ? (
          <div className="text-center space-y-6">
            <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 size={48} className="mx-auto mb-4" />
              <p className="font-bold text-lg">Email Sent!</p>
              <p className="text-sm mt-2 opacity-80">We've sent a password reset link to <span className="font-bold">{email}</span>.</p>
            </div>
            <Link to="/login" className="inline-flex items-center gap-2 text-primary-blue font-bold hover:underline">
              Return to Login <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-6">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-sub" size={18} />
              <input 
                type="email" 
                placeholder="Email Address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 p-4 rounded-2xl bg-soft-gray border-none focus:ring-2 focus:ring-primary-blue transition-all" 
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary-blue hover:bg-opacity-95 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 transition active:scale-[0.98] disabled:opacity-70"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                  Send Reset Link <ArrowRight size={18} />
                </>
              )}
            </button>

            <div className="text-center">
              <Link to="/login" className="text-text-sub text-sm hover:text-text-main transition-colors">
                Back to Login
              </Link>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
