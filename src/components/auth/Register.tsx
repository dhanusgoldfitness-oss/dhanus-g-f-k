import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { Card } from '../ui';
import { User, Mail, Lock, Phone, Shield, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('agency_owner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone,
            role: role
          }
        }
      });

      if (signUpError) throw signUpError;

      if (data.user) {
        // Success - usually redirects to login or dashboard if email confirmation is off
        // Or shows a "Check your email" message
        navigate('/login', { state: { message: "Account created! Please check your email to verify your account." } });
      }
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 bg-gradient-to-br from-background to-soft-gray">
      <Card className="w-full max-w-md p-8 shadow-2xl border-none bg-card/80 backdrop-blur-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-primary-blue/10 text-primary-blue mb-4">
            <User size={32} />
          </div>
          <h1 className="text-3xl font-bold text-text-main">Create Account</h1>
          <p className="text-text-sub mt-2">Join Dhanus Gold SEO AI ecosystem</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-sub" size={18} />
            <input 
              type="text" 
              placeholder="Full Name" 
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full pl-12 p-4 rounded-2xl bg-soft-gray border-none focus:ring-2 focus:ring-primary-blue transition-all" 
              required
            />
          </div>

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

          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-text-sub" size={18} />
            <input 
              type="tel" 
              placeholder="Phone Number" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full pl-12 p-4 rounded-2xl bg-soft-gray border-none focus:ring-2 focus:ring-primary-blue transition-all" 
            />
          </div>

          <div className="relative">
            <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-text-sub" size={18} />
            <select 
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full pl-12 p-4 rounded-2xl bg-soft-gray border-none focus:ring-2 focus:ring-primary-blue transition-all appearance-none text-text-main"
            >
              <option value="agency_owner">Agency Owner</option>
              <option value="staff">Agency Staff</option>
              <option value="client">Client</option>
            </select>
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-sub" size={18} />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 p-4 rounded-2xl bg-soft-gray border-none focus:ring-2 focus:ring-primary-blue transition-all" 
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-sub" size={18} />
            <input 
              type="password" 
              placeholder="Confirm Password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
                Create Account <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-text-sub text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-blue font-bold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
