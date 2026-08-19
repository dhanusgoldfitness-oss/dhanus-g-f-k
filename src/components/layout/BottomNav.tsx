import { LayoutDashboard, FileSearch, Target, Sparkles, FileText, MoreHorizontal } from 'lucide-react';
import { ModuleType } from '../../types';

export default function BottomNav({ activeModule, setActiveModule }: { activeModule: string, setActiveModule: (id: ModuleType) => void }) {
  const items = [
    { id: 'dashboard', name: 'Home', icon: LayoutDashboard },
    { id: 'audit', name: 'Audit', icon: FileSearch },
    { id: 'optimization', name: 'Optimize', icon: Target },
    { id: 'aiAssistant', name: 'AI Chat', icon: Sparkles },
    { id: 'reports', name: 'Reports', icon: FileText },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-soft-gray p-2 flex justify-around items-center z-50 pb-safe">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => setActiveModule(item.id as ModuleType)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
              activeModule === item.id ? 'text-primary-blue' : 'text-text-sub'
            }`}
          >
            <Icon size={24} />
            <span className="text-[10px] font-medium">{item.name}</span>
          </button>
        );
      })}
    </nav>
  );
}
