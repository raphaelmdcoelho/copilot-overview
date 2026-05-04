import { LayoutGrid, Info, LogOut, Users } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Button } from './ui/button';

const navItems = [
  { to: '/board', label: 'Board', icon: LayoutGrid },
  { to: '/users', label: 'Users', icon: Users, adminOnly: true },
  { to: '/about', label: 'About', icon: Info },
];

function NavItem({ item }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition duration-200 ease-swift ${
          isActive ? 'bg-accent text-white shadow-glow' : 'text-slate-400 hover:bg-white/5 hover:text-white'
        }`
      }
    >
      <Icon className="h-4 w-4" />
      <span>{item.label}</span>
    </NavLink>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const items = navItems.filter((item) => !item.adminOnly || user?.role === 'admin');

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="surface-blur sticky top-0 z-30 hidden h-screen border-r border-white/10 bg-[#0d0f16]/80 px-6 py-8 lg:flex lg:flex-col">
        <div>
          <div className="mb-10 space-y-3">
            <p className="text-xs uppercase tracking-[0.45em] text-accentSoft">Kanban Studio</p>
            <h1 className="text-3xl font-semibold leading-tight text-white">Editorial workflow for modern teams.</h1>
            <p className="max-w-xs text-sm text-slate-400">A compact board built for crisp demos, quick handoffs, and visually clear delivery.</p>
          </div>
          <nav className="space-y-2">
            {items.map((item) => (
              <NavItem key={item.to} item={item} />
            ))}
          </nav>
        </div>

        <div className="mt-auto rounded-[28px] border border-white/10 bg-white/5 p-4">
          <div className="mb-4 flex items-center gap-3">
            <Avatar>
              <AvatarFallback>{user?.avatar || user?.name?.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium text-white">{user?.name}</div>
              <div className="text-xs uppercase tracking-[0.22em] text-slate-400">{user?.role}</div>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-between" onClick={logout}>
            Logout
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </aside>

      <div className="relative flex min-h-screen flex-col pb-24 lg:pb-0">
        <header className="surface-blur sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#0f1117]/80 px-5 py-4 lg:hidden">
          <div>
            <div className="text-xs uppercase tracking-[0.35em] text-accentSoft">Kanban Studio</div>
            <div className="font-heading text-lg font-semibold text-white">{items.find((item) => item.to === location.pathname)?.label || 'Workspace'}</div>
          </div>
          <Button variant="ghost" size="icon" onClick={logout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </header>

        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8"
          >
            <Outlet />
          </motion.main>
        </AnimatePresence>

        <nav className="surface-blur fixed inset-x-4 bottom-4 z-30 grid grid-cols-3 gap-2 rounded-[28px] border border-white/10 bg-[#121520]/90 p-2 lg:hidden">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 text-xs ${
                  isActive ? 'bg-accent text-white' : 'text-slate-400'
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
