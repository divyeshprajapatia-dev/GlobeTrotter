import type { ReactNode } from 'react';
import { CalendarDays, Compass, LayoutDashboard, Luggage, Map, Plus } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getUser, initials, logout } from '../lib';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My trips', to: '/trips', icon: Luggage },
  { label: 'Discover', to: '/explore', icon: Compass },
  { label: 'Calendar', to: '/calendar', icon: CalendarDays }
];

export default function AppShell({ children, title, action }: { children: ReactNode; title?: string; action?: ReactNode }) {
  const navigate = useNavigate(); const location = useLocation(); const user = getUser();
  return <div className="app-backdrop min-h-screen">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/8 bg-[#061725]/90 p-5 lg:flex">
      <button onClick={() => navigate('/dashboard')} className="mb-10 flex items-center gap-3 text-left"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#39d6b8] text-[#072132]"><Map className="h-5 w-5" /></span><span><strong className="block text-lg tracking-tight text-white">GlobeTrotter</strong><small className="text-xs text-[#8eabb6]">Travel, thoughtfully</small></span></button>
      <nav className="space-y-1">{navItems.map(({ label, to, icon: Icon }) => <button key={to} onClick={() => navigate(to)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${location.pathname === to ? 'bg-[#173c4d] text-[#63e5ce]' : 'text-[#aac2ca] hover:bg-white/6 hover:text-white'}`}><Icon className="h-4 w-4" />{label}</button>)}</nav>
      <button onClick={() => navigate('/create-trip')} className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-[#e9a84e] px-4 py-3 text-sm font-bold text-[#182a34] shadow-lg shadow-[#e9a84e]/10 transition hover:-translate-y-0.5"><Plus className="h-4 w-4" /> Plan a new trip</button>
      <div className="mt-auto border-t border-white/8 pt-4"><button onClick={() => navigate('/profile')} className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/6"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#39d6b8] text-xs font-black text-[#072132]">{initials(user.firstName || user.username)}</span><span className="min-w-0"><strong className="block truncate text-sm text-white">{user.firstName || user.username || 'Your profile'}</strong><small className="block truncate text-xs text-[#8eabb6]">Manage account</small></span></button><button onClick={() => { logout(); navigate('/'); }} className="mt-2 w-full px-2 text-left text-xs text-[#8eabb6] hover:text-white">Sign out</button></div>
    </aside>
    <div className="lg:pl-64"><header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between border-b border-white/8 bg-[#071a2a]/80 px-5 py-4 backdrop-blur-md md:px-8"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#63e5ce]">Your next adventure</p><h1 className="text-xl font-black text-white">{title || 'Good to see you'}</h1></div><div className="flex items-center gap-3">{action}<button onClick={() => navigate('/profile')} className="grid h-10 w-10 place-items-center rounded-full border border-white/12 bg-[#123247] text-xs font-black text-[#79e6d5]">{initials(user.firstName || user.username)}</button></div></header><main className="soft-grid min-h-[calc(100vh-72px)] px-5 py-7 pb-22 md:px-8">{children}</main></div>
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-white/10 bg-[#061725]/95 px-2 py-2 backdrop-blur lg:hidden">{navItems.map(({ label, to, icon: Icon }) => <button key={to} onClick={() => navigate(to)} className={`grid place-items-center gap-1 rounded-lg px-3 py-1 text-[10px] ${location.pathname === to ? 'text-[#63e5ce]' : 'text-[#90aab2]'}`}><Icon className="h-4 w-4" />{label}</button>)}</nav>
  </div>;
}
