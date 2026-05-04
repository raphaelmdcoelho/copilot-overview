import { useEffect, useState } from 'react';
import { Shield, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { createUser, deleteUser, fetchUsers, updateUser } from '../api/client';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../lib/utils';

const initialForm = {
  name: '',
  email: '',
  password: '',
  role: 'member',
};

export default function UsersPage() {
  const { user: currentUser, syncUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    async function loadUsers() {
      try {
        const payload = await fetchUsers();
        setUsers(payload);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    setCreating(true);

    try {
      const created = await createUser(form);
      setUsers((current) => [...current, created]);
      setForm(initialForm);
      toast.success('User created.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleRoleChange(targetUser, role) {
    try {
      const updated = await updateUser(targetUser.id, { role });
      setUsers((current) => current.map((user) => (user.id === updated.id ? updated : user)));
      if (updated.id === currentUser.id) {
        syncUser(updated);
      }
      toast.success('Role updated.');
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function handleDelete(targetUser) {
    if (!window.confirm(`Delete ${targetUser.name}?`)) {
      return;
    }

    try {
      await deleteUser(targetUser.id);
      setUsers((current) => current.filter((user) => user.id !== targetUser.id));
      toast.success('User deleted.');
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[0.78fr_1.22fr]">
        <form onSubmit={handleCreate} className="rounded-[30px] border border-white/10 bg-[#121520]/90 p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-accent/20 bg-accent/10 p-3 text-accentSoft">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-slate-500">Invite user</div>
              <h1 className="text-2xl font-semibold text-white">Create teammate</h1>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <label className="block space-y-2 text-sm text-slate-300">
              <span>Name</span>
              <input
                required
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              />
            </label>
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
              <span>Temporary password</span>
              <input
                required
                minLength={6}
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              />
            </label>
            <label className="block space-y-2 text-sm text-slate-300">
              <span>Role</span>
              <select value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          </div>

          <Button className="mt-6 w-full" disabled={creating}>
            {creating ? 'Creating user...' : 'Create user'}
          </Button>
        </form>

        <div className="rounded-[30px] border border-white/10 bg-noise p-6 shadow-card">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-400">
            <Shield className="h-3.5 w-3.5" />
            Admin controls
          </div>
          <h2 className="mt-5 text-3xl font-semibold text-white">Manage team access, update roles, and keep the demo environment tidy.</h2>
          <p className="mt-4 max-w-2xl text-slate-400">This page is restricted to admins. Self-deletion is blocked, while role changes update immediately and keep the stored session user in sync.</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-[30px] border border-white/10 bg-[#121520]/90 shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="border-b border-white/10 bg-white/5 text-xs uppercase tracking-[0.28em] text-slate-500">
              <tr>
                <th className="px-5 py-4">Name</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Joined</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-5 py-6 text-slate-400" colSpan={5}>
                    Loading users...
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isSelf = user.id === currentUser.id;
                  return (
                    <tr key={user.id} className="border-b border-white/5 text-sm text-slate-300 transition duration-200 hover:bg-white/[0.03]">
                      <td className="px-5 py-4 font-medium text-white">{user.name}</td>
                      <td className="px-5 py-4 text-slate-400">{user.email}</td>
                      <td className="px-5 py-4">
                        <select
                          value={user.role}
                          onChange={(event) => handleRoleChange(user, event.target.value)}
                          className="min-w-[120px]"
                        >
                          <option value="member">Member</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-4 text-slate-400">{formatDate(user.created_at)}</td>
                      <td className="px-5 py-4 text-right">
                        <Button variant="ghost" onClick={() => handleDelete(user)} disabled={isSelf}>
                          {isSelf ? 'Current user' : 'Delete'}
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
