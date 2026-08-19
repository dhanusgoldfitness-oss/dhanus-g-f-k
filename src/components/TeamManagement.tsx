import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui';
import { Users, Briefcase, Mail, CheckCircle2, Plus, Shield, Loader2, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useToast } from '../context/ToastContext';

interface MemberRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  type: 'member' | 'invite';
  lastActive?: string;
}

export default function TeamManagement() {
  const { toast } = useToast();
  const [view, setView] = useState<'members' | 'add'>('members');
  const [loading, setLoading] = useState(false);
  const [team, setTeam] = useState<MemberRecord[]>([]);

  // Invite form inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('SEO Manager');

  const fetchTeamAndInvites = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Fetch team members with profile details
      const { data: dbMembers, error: memErr } = await supabase
        .from('team_members')
        .select(`
          id,
          role,
          status,
          user_id,
          profiles (
            full_name,
            email
          )
        `);

      if (memErr) throw memErr;

      // 2. Fetch pending invitations
      const { data: dbInvites, error: invErr } = await supabase
        .from('invitations')
        .select('*')
        .eq('status', 'pending');

      if (invErr) throw invErr;

      const formatted: MemberRecord[] = [];

      // Format team members
      if (dbMembers && dbMembers.length > 0) {
        dbMembers.forEach((m: any) => {
          const profile = m.profiles;
          formatted.push({
            id: m.id,
            name: profile?.full_name || 'Active Colleague',
            email: profile?.email || 'N/A',
            role: m.role || 'Staff',
            status: m.status || 'Active',
            type: 'member',
            lastActive: '5m ago'
          });
        });
      } else {
        // Fallback: Show the current logged-in user as the primary team manager
        formatted.push({
          id: user.id,
          name: user.user_metadata?.full_name || 'Primary Owner',
          email: user.email || '',
          role: 'Super Admin',
          status: 'Active',
          type: 'member',
          lastActive: 'Active now'
        });
      }

      // Format pending invites
      if (dbInvites && dbInvites.length > 0) {
        dbInvites.forEach((inv: any) => {
          formatted.push({
            id: inv.id,
            name: inv.invitee_name || 'Invited colleague',
            email: inv.invitee_email,
            role: inv.role || 'SEO Manager',
            status: 'Pending Invite',
            type: 'invite',
            lastActive: 'Expires in 7 days'
          });
        });
      }

      setTeam(formatted);
    } catch (err: any) {
      console.error(err);
      toast(`Failed to load team: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamAndInvites();
  }, []);

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast("Please provide both name and email.", "error");
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not logged in");

      // Query user's agency domain
      const { data: profile } = await supabase
        .from('profiles')
        .select('agency_id')
        .eq('id', user.id)
        .maybeSingle();

      const agencyId = profile?.agency_id || null;

      const { error } = await supabase
        .from('invitations')
        .insert({
          agency_id: agencyId,
          invited_by: user.id,
          invitee_email: email,
          invitee_name: name,
          role: role,
          access_level: role === 'Super Admin' ? 'owner' : 'staff',
          status: 'pending',
          expires_at: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString()
        });

      if (error) throw error;

      toast(`Invitation sent to ${email} successfully!`, "success");
      setName('');
      setEmail('');
      setView('members');
      fetchTeamAndInvites();
    } catch (err: any) {
      toast(`Failed to send invitation: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { icon: Users, title: 'Total Active Members', value: team.filter(m => m.type === 'member').length.toString() },
          { icon: Mail, title: 'Pending Invites', value: team.filter(m => m.type === 'invite').length.toString() },
          { icon: Briefcase, title: 'Total Workforce', value: team.length.toString() },
          { icon: CheckCircle2, title: 'Assigned Audits', value: '45' },
        ].map((item, i) => (
          <Card key={i} className="p-6 rounded-[28px] border-none shadow-sm flex flex-col items-center justify-center gap-2">
            <item.icon className="text-primary-blue" size={24} />
            <h3 className="text-[10px] font-semibold text-text-sub text-center">{item.title}</h3>
            <p className="text-lg font-bold text-text-main">{item.value}</p>
          </Card>
        ))}
      </div>

      {/* Team Members List / Invite Form */}
      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Workspace Members</h2>
            {view === 'members' && (
              <button 
                onClick={() => setView('add')} 
                className="flex items-center gap-2 bg-primary-blue text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-600 transition text-sm"
              >
                  <Plus size={18}/> Invite Member
              </button>
            )}
        </div>

        {loading && team.length === 0 ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-primary-blue" size={32} />
          </div>
        ) : view === 'members' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="text-text-sub border-b border-soft-gray">
                        <th className="text-left pb-4">Name</th>
                        <th className="text-left pb-4">Email</th>
                        <th className="text-left pb-4">Workspace Role</th>
                        <th className="text-left pb-4">Connection Status</th>
                        <th className="text-left pb-4">Activity Log</th>
                    </tr>
                </thead>
                <tbody>
                    {team.map((m) => (
                        <tr key={m.id} className="border-b border-soft-gray last:border-none hover:bg-soft-gray/10 transition">
                            <td className="py-4 font-semibold text-text-main">{m.name}</td>
                            <td className="py-4 font-mono text-xs">{m.email}</td>
                            <td className="py-4 font-medium">{m.role}</td>
                            <td className="py-4">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${m.type === 'member' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                {m.status}
                              </span>
                            </td>
                            <td className="py-4 text-xs text-text-sub">{m.lastActive}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        ) : (
          <form onSubmit={handleInviteSubmit} className="space-y-6 max-w-xl">
              <div className="flex items-center gap-2 text-text-sub hover:text-text-main cursor-pointer" onClick={() => setView('members')}>
                <ArrowLeft size={16} />
                <span className="text-xs font-semibold">Back to members list</span>
              </div>
              <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-text-sub ml-1">Full Name</label>
                    <input 
                      placeholder="Jane Doe" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm text-text-main" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-text-sub ml-1">Email Address</label>
                    <input 
                      type="email"
                      placeholder="jane@domain.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm text-text-main" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-text-sub ml-1">Role Type</label>
                    <select 
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm text-text-main"
                    >
                        <option value="Super Admin">Super Admin</option>
                        <option value="SEO Manager">SEO Manager</option>
                        <option value="SEO Staff">SEO Staff</option>
                    </select>
                  </div>
              </div>
              <div className="flex gap-4 pt-4">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="bg-primary-blue text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-blue-600 transition flex items-center gap-2"
                  >
                    {loading && <Loader2 className="animate-spin" size={16} />}
                    <span>Send Workspace Invite</span>
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setView('members')} 
                    className="bg-soft-gray text-text-main px-8 py-4 rounded-2xl font-bold text-sm hover:bg-neutral-200 transition"
                  >
                    Cancel
                  </button>
              </div>
          </form>
        )}
      </Card>
    </div>
  );
}
