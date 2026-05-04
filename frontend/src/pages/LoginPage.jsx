import { useState } from 'react';
import { ArrowRight, LockKeyhole, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: 'admin@demo.com', password: 'admin123' });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);

    try {
      await login(form);
      toast.success('Signed in successfully.');
      navigate('/board');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.2fr_0.8fr]">
      <motion.section
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45 }}
        className="hidden flex-col justify-between border-r border-white/10 bg-noise px-12 py-14 lg:flex"
      >
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-accentSoft">
            <Sparkles className="h-3.5 w-3.5" />
            Neon Editorial Kanban
          </div>
          <h1 className="max-w-xl text-5xl font-semibold leading-[1.05] text-white">A polished full-stack board for demos, reviews, and handoff-ready storytelling.</h1>
          <p className="mt-6 max-w-lg text-lg text-slate-400">Clean task structure, animated drag and drop, offline SQLite persistence, and an admin surface for team management.</p>
        </div>

        <div className="grid max-w-xl gap-4 md:grid-cols-2">
          <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
            <div className="text-xs uppercase tracking-[0.3em] text-slate-500">Demo Admin</div>
            <div className="mt-4 text-2xl font-semibold text-white">admin@demo.com</div>
            <div className="mt-1 text-slate-400">Password: admin123</div>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
            <div className="text-xs uppercase tracking-[0.3em] text-slate-500">Demo Member</div>
            <div className="mt-4 text-2xl font-semibold text-white">member@demo.com</div>
            <div className="mt-1 text-slate-400">Password: member123</div>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex items-center justify-center px-5 py-10 sm:px-8"
      >
        <form onSubmit={handleSubmit} className="w-full max-w-md rounded-[32px] border border-white/10 bg-[#121520]/90 p-8 shadow-card">
          <div className="mb-8 flex items-center gap-3">
            <div className="rounded-2xl border border-accent/30 bg-accent/15 p-3 text-accentSoft">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-slate-500">Welcome back</div>
              <h2 className="text-3xl font-semibold text-white">Sign in</h2>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block space-y-2 text-sm text-slate-300">
              <span>Email</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
            </label>
            <label className="block space-y-2 text-sm text-slate-300">
              <span>Password</span>
              <input
                type="password"
                required
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              />
            </label>
          </div>

          <Button className="mt-6 w-full" size="lg" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Enter workspace'}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <p className="mt-6 text-sm text-slate-400">
            Need a new account?{' '}
            <Link to="/register" className="text-accentSoft hover:text-white">
              Create one here
            </Link>
          </p>
        </form>
      </motion.section>
    </div>
  );
}
