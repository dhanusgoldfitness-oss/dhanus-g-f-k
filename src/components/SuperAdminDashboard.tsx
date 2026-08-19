import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui';
import { Users, Briefcase, FileText, DollarSign, Activity, AlertTriangle, ShieldCheck, Mail, Zap, Settings, TrendingUp } from 'lucide-react';

export default function SuperAdminDashboard() {
  const [view, setView] = useState<'overview'>('overview');

  const stats = [
    { icon: Users, title: 'Total Users', value: '1,240' },
    { icon: Briefcase, title: 'Total Agencies', value: '45' },
    { icon: DollarSign, title: 'Monthly Revenue', value: '₹12.5L' },
    { icon: Zap, title: 'Websites Audited', value: '8,450' },
    { icon: Activity, title: 'System Health', value: '99.9%', color: 'text-success-green' },
    { icon: AlertTriangle, title: 'Open Tickets', value: '12', color: 'text-alert-red' },
  ];

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {stats.map((item, i) => (
          <Card key={i} className="p-6 rounded-[28px] border-none shadow-sm flex flex-col items-center justify-center gap-2">
            <item.icon className={`${item.color || 'text-primary-blue'}`} size={24} />
            <h3 className="text-[10px] font-semibold text-text-sub text-center">{item.title}</h3>
            <p className="text-lg font-bold text-text-main">{item.value}</p>
          </Card>
        ))}
      </div>

      {/* Revenue Analytics (Placeholder) */}
      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <CardTitle className="text-xl mb-6">Revenue Analytics</CardTitle>
        <div className="h-48 bg-soft-gray rounded-2xl flex items-center justify-center text-text-sub">
            <TrendingUp size={48} className="opacity-20" />
            <p className="ml-4 font-medium">Revenue Growth Chart Placeholder</p>
        </div>
      </Card>

      {/* Tables for Users and Agencies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
            <CardTitle className="text-xl mb-6">Recent Users</CardTitle>
            <table className="w-full text-sm">
                <thead>
                    <tr className="text-text-sub border-b border-soft-gray"><th className="text-left pb-4">Name</th><th className="text-left pb-4">Role</th><th className="text-left pb-4">Status</th></tr>
                </thead>
                <tbody>
                    {[ { name: 'Alice', role: 'Agency Owner', status: 'Active' }, { name: 'Bob', role: 'SEO Staff', status: 'Active' }].map((u, i) => (
                        <tr key={i} className="border-b border-soft-gray last:border-none">
                            <td className="py-4 font-medium">{u.name}</td>
                            <td className="py-4">{u.role}</td>
                            <td className="py-4 text-success-green">{u.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Card>
        <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
            <CardTitle className="text-xl mb-6">Recent Agencies</CardTitle>
            <table className="w-full text-sm">
                <thead>
                    <tr className="text-text-sub border-b border-soft-gray"><th className="text-left pb-4">Agency</th><th className="text-left pb-4">Clients</th><th className="text-left pb-4">Plan</th></tr>
                </thead>
                <tbody>
                    {[ { name: 'Digitize Inc', clients: '12', plan: 'Agency' }, { name: 'SEO Pro', clients: '5', plan: 'Pro' }].map((a, i) => (
                        <tr key={i} className="border-b border-soft-gray last:border-none">
                            <td className="py-4 font-medium">{a.name}</td>
                            <td className="py-4">{a.clients}</td>
                            <td className="py-4 font-semibold">{a.plan}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Card>
      </div>
      
      {/* Notifications */}
      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <CardTitle className="text-xl mb-6">Send Platform Notification</CardTitle>
        <div className="flex gap-4">
            <input placeholder="Notification Title" className="p-4 rounded-2xl bg-soft-gray border-none flex-1"/>
            <button className="bg-primary-blue text-white px-8 py-4 rounded-2xl font-bold">Send Notification</button>
        </div>
      </Card>
    </div>
  );
}
