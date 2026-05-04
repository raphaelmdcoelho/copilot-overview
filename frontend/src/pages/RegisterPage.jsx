import { useState } from 'react';
import { ArrowRight, UserRoundPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);

    try {
      await register(form);
      toast.success('Account created.');
      navigate('/board');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        onSubmit={handleSubmit}
        className="grid w-full max-w-5xl gap-8 rounded-[36px] border border-white/10 bg-[#121520]/88 p-6 shadow-card lg:grid-cols-[0.95fr_1.05fr] lg:p-10"
      >
        <div className="rounded-[30px] border border-white/10 bg-noise p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-xs uppercase tracking-[0.25em] text-accentSoft">
            <UserRoundPlus className="h-3.5 w-3.5" />
            Start a new workspace presence
          </div>
          <h1 className="mt-6 max-w-md text-4xl font-semibold leading-tight text-white">Create your account and jump straight into the seeded board.</h1>
          <p className="mt-4 max-w-md text-slate-400">Registration creates a member account immediately, stores the JWT locally, and opens the board without any extra setup.</p>
          <div className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
            Admin-only tools stay protected after sign-in. Use the seeded admin account if you want to review user management.
          </div>
        </div>

        <div className="p-2 lg:p-6">
          <div className="mb-8">
            <div className="text-xs uppercase tracking-[0.3em] text-slate-500">Register</div>
            <h2 className="mt-2 text-3xl font-semibold text-white">Create account</h2>
          </div>

          <div className="space-y-4">
            <label className="block space-y-2 text-sm text-slate-300">
              <span>Name</span>
              <input
                required
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Mason Carter"
              />
            </label>
            <label className="block space-y-2 text-sm text-slate-300">
              <span>Email</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="mason@demo.com"
              />
            </label>
            <label className="block space-y-2 text-sm text-slate-300">
              <span>Password</span>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="At least 6 characters"
              />
            </label>
          </div>

          <Button className="mt-6 w-full" size="lg" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create and continue'}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <p className="mt-6 text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-accentSoft hover:text-white">
              Sign in
            </Link>
          </p>
        </div>
      </motion.form>
    </div>
  );
}
