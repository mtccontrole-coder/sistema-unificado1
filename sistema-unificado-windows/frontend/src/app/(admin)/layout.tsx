'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Users, ClipboardList, CalendarCheck,
  AlertCircle, LogOut, Shield,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const nav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/matriculas', label: 'Matrículas', icon: ClipboardList },
  { href: '/frequencia', label: 'Frequência', icon: CalendarCheck },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  const envBadge = user.environment === 'ITC'
    ? 'bg-red-600 text-white'
    : 'bg-blue-700 text-white';

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside
        className="w-64 flex-shrink-0 border-r"
        style={{ backgroundColor: 'var(--brand-secondary)', color: '#fff' }}
      >
        <div className="p-5 border-b border-white/10">
          <div className="text-2xl font-bold">MTC · ITC</div>
          <div className="text-xs opacity-60 mt-1">Gestão Unificada</div>
        </div>

        <nav className="p-3 space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                  active ? 'bg-white/15 font-semibold' : 'hover:bg-white/10'
                }`}
              >
                <Icon size={18} /> {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-64 p-3 border-t border-white/10 bg-black/20">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={14} />
            <span className="text-xs opacity-70">{user.role.replace('_', ' ')}</span>
          </div>
          <div className="text-sm font-medium truncate">{user.nome}</div>
          <div className="text-xs opacity-60 truncate">{user.email}</div>
          <button
            onClick={logout}
            className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 text-sm bg-white/10 hover:bg-white/20 rounded-lg"
          >
            <LogOut size={14} /> Sair
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b px-6 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">Sistema Unificado</h1>
            <div className="text-xs text-slate-500">Operando no ambiente abaixo</div>
          </div>
          <div className={`px-3 py-1.5 rounded-lg font-bold text-sm ${envBadge}`}>
            Ambiente: {user.environment}
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
