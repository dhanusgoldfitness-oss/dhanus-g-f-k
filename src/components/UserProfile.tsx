import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { profileService } from '../services/profileService';
import { 
  User, Mail, Key, Eye, EyeOff, Save, CheckCircle, AlertTriangle, 
  RefreshCw, Shield, HelpCircle, LogOut 
} from 'lucide-react';

export default function UserProfile() {
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // User details state
  const [userId, setUserId] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [currentEmail, setCurrentEmail] = useState('');
  
  // Passwords state
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Load user profile and auth details
  useEffect(() => {
    async function loadUserData() {
      try {
        setInitialLoading(true);
        setError(null);

        if (!isSupabaseConfigured || !supabase) {
          // Demo fallback
          setUserId('demo-user-id');
          setDisplayName('Demo Admin');
          setEmail('demo@dgfaiseo.com');
          setCurrentEmail('demo@dgfaiseo.com');
          setInitialLoading(false);
          return;
        }

        // 1. Get auth user
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
          setError('Could not fetch active session. Please verify your login state.');
          setInitialLoading(false);
          return;
        }

        setUserId(user.id);
        setEmail(user.email || '');
        setCurrentEmail(user.email || '');

        // 2. Fetch from DB profile (and fallback to auth metadata)
        const profileRes = await profileService.getMyProfile();
        if (profileRes.data) {
          setDisplayName(profileRes.data.full_name || user.user_metadata?.full_name || 'Owner');
        } else {
          setDisplayName(user.user_metadata?.full_name || 'Owner');
        }

      } catch (err: any) {
        console.error('Failed to load profile details:', err);
        setError(err.message || 'An error occurred while loading profile details.');
      } finally {
        setInitialLoading(false);
      }
    }

    loadUserData();
  }, []);

  // Handle save changes
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedName = displayName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError('Display name is required.');
      return;
    }

    if (!trimmedEmail) {
      setError('Email address is required.');
      return;
    }

    // Password validation if input
    if (password || confirmPassword) {
      if (password !== confirmPassword) {
        setError('New passwords do not match.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
    }

    setLoading(true);

    try {
      if (!isSupabaseConfigured || !supabase) {
        // Mock success in Demo Mode
        setTimeout(() => {
          setSuccess('Demo profile successfully updated! (Local offline demonstration only)');
          setCurrentEmail(trimmedEmail);
          setLoading(false);
        }, 1200);
        return;
      }

      // 1. Prepare updates for Auth
      const authUpdates: any = {
        data: { full_name: trimmedName }
      };

      if (trimmedEmail !== currentEmail) {
        authUpdates.email = trimmedEmail;
      }

      if (password) {
        authUpdates.password = password;
      }

      // 2. Invoke Supabase Auth Update
      const { data: authData, error: authUpdateError } = await supabase.auth.updateUser(authUpdates);
      
      if (authUpdateError) {
        setError(authUpdateError.message);
        setLoading(false);
        return;
      }

      // 3. Update profiles table in DB
      const { error: dbError } = await profileService.updateMyProfile({
        full_name: trimmedName,
        email: trimmedEmail
      });

      if (dbError) {
        console.warn('Profile table sync warning:', dbError);
        // We do not fail the whole process since Auth was updated successfully.
      }

      // 4. Formulate perfect success message
      let msg = 'Your profile details have been successfully saved.';
      if (trimmedEmail !== currentEmail) {
        msg += ' An email confirmation link has been sent to both your new and old email addresses. The email change will take effect once confirmed.';
        // Reset local input to active email until confirmed
        setEmail(currentEmail);
      }

      setSuccess(msg);
      setPassword('');
      setConfirmPassword('');
      
      // Update current state if successful
      if (authData?.user) {
        setDisplayName(authData.user.user_metadata?.full_name || trimmedName);
        if (trimmedEmail === currentEmail) {
          setCurrentEmail(authData.user.email || trimmedEmail);
        }
      }

    } catch (err: any) {
      console.error('Update profile error:', err);
      setError(err?.message || 'Failed to update user profile details.');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <RefreshCw className="w-8 h-8 text-primary-blue animate-spin" />
        <span className="text-sm font-semibold text-text-sub">Loading user profile details...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Alert panels */}
      {error && (
        <div className="bg-rose-500/10 text-rose-400 p-4 rounded-2xl text-xs border border-rose-500/20 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Failed to save updates</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-emerald-500/10 text-emerald-400 p-4 rounded-2xl text-xs border border-emerald-500/20 flex items-start gap-3">
          <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Changes applied successfully</p>
            <p className="mt-0.5">{success}</p>
          </div>
        </div>
      )}

      {/* Profile Form Card */}
      <Card className="bg-card border-none">
        <CardHeader className="border-b border-soft-gray p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-blue/10 rounded-2xl text-primary-blue">
              <User size={24} />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-text-main">Account Profile Settings</CardTitle>
              <p className="text-xs text-text-sub mt-0.5">Manage your credentials, display identity, and secure password updates via Supabase Auth.</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Display Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-sub ml-1 flex items-center gap-1.5">
                  <User size={12} className="text-neutral-500" />
                  Display Name / Full Name
                </label>
                <input 
                  type="text" 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full p-4 rounded-2xl bg-soft-gray text-text-main border-none focus:outline-none focus:ring-2 focus:ring-primary-blue text-sm font-medium"
                  required
                  disabled={loading}
                />
                <p className="text-[10px] text-text-sub ml-1">Used across dashboards, reports, and audit logs.</p>
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-sub ml-1 flex items-center gap-1.5">
                  <Mail size={12} className="text-neutral-500" />
                  Email Address
                </label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@agency.com"
                  className="w-full p-4 rounded-2xl bg-soft-gray text-text-main border-none focus:outline-none focus:ring-2 focus:ring-primary-blue text-sm font-medium"
                  required
                  disabled={loading}
                />
                <p className="text-[10px] text-text-sub ml-1">Modifying email requires verifying both active mailboxes.</p>
              </div>

              {/* Password */}
              <div className="space-y-1.5 relative">
                <label className="text-xs font-semibold text-text-sub ml-1 flex items-center gap-1.5">
                  <Key size={12} className="text-neutral-500" />
                  New Password (Optional)
                </label>
                <div className="relative">
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-4 pr-12 rounded-2xl bg-soft-gray text-text-main border-none focus:outline-none focus:ring-2 focus:ring-primary-blue text-sm font-medium"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-sub hover:text-text-main transition"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-[10px] text-text-sub ml-1">Leave blank to keep your current secure password.</p>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5 relative">
                <label className="text-xs font-semibold text-text-sub ml-1 flex items-center gap-1.5">
                  <Key size={12} className="text-neutral-500" />
                  Confirm New Password
                </label>
                <div className="relative">
                  <input 
                    type={showConfirmPassword ? 'text' : 'password'} 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-4 pr-12 rounded-2xl bg-soft-gray text-text-main border-none focus:outline-none focus:ring-2 focus:ring-primary-blue text-sm font-medium"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-sub hover:text-text-main transition"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-[10px] text-text-sub ml-1">Must exactly match the new password specified.</p>
              </div>

            </div>

            {/* Email notice warning banner */}
            {email !== currentEmail && (
              <div className="bg-[#1A8FFF]/10 border border-[#1A8FFF]/20 text-[#1A8FFF] p-4 rounded-2xl text-xs flex gap-3 items-start">
                <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-semibold block">Email Change Pending Action</span>
                  <p className="text-neutral-300">Supabase Auth operates dual-address validation. A verification request link will be transmitted to both <strong className="text-white">{currentEmail}</strong> and <strong className="text-white">{email}</strong> before changes complete.</p>
                </div>
              </div>
            )}

            <div className="pt-4 flex items-center justify-between border-t border-soft-gray">
              <span className="text-[10px] font-semibold text-neutral-500 font-mono">
                ID: {userId || 'N/A'}
              </span>
              <button 
                type="submit" 
                className="bg-primary-blue hover:bg-opacity-95 text-white p-4 px-8 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/10 transition active:scale-[0.98] disabled:opacity-50"
                disabled={loading}
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save size={16} />}
                {loading ? 'Saving updates...' : 'Save User Profile'}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
