import { motion } from 'framer-motion';
import { Boxes, Database, ShieldCheck, Sparkles } from 'lucide-react';

const techStack = [
  { label: 'Frontend', value: 'React + Vite + Tailwind CSS + dnd-kit' },
  { label: 'Backend', value: 'Node.js + Express + SQLite' },
  { label: 'Auth', value: 'JWT in localStorage + bcryptjs' },
  { label: 'Motion', value: 'Framer Motion + tactile hover states' },
];

const team = [
  { name: 'Avery Stone', role: 'Product Director', accent: 'from-accent/40 to-cyan-400/20' },
  { name: 'Mila Chen', role: 'Interaction Designer', accent: 'from-cyan-400/30 to-teal-400/20' },
  { name: 'Jules Navarro', role: 'Full-Stack Engineer', accent: 'from-high/30 to-accent/20' },
];

const cards = [
  {
    title: 'Visually deliberate',
    copy: 'The interface leans editorial: neon emphasis, layered surfaces, and compact information density.',
    icon: Sparkles,
  },
  {
    title: 'Offline friendly',
    copy: 'SQLite and better-sqlite3 keep the app fully local, deterministic, and easy to demo anywhere.',
    icon: Database,
  },
  {
    title: 'Clean permissions',
    copy: 'Admin-only user controls are isolated from the main board while the workflow pages stay fast and focused.',
    icon: ShieldCheck,
  },
  {
    title: 'Composable structure',
    copy: 'Frontend routes and backend resources stay separated so the demo remains understandable under time pressure.',
    icon: Boxes,
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32 }}
        className="rounded-[34px] border border-white/10 bg-noise p-8 shadow-card lg:p-10"
      >
        <div className="max-w-3xl">
          <div className="text-xs uppercase tracking-[0.35em] text-accentSoft">About the app</div>
          <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">Kanban Studio is a compact demonstration app with a high-fidelity workflow surface.</h1>
          <p className="mt-5 text-lg text-slate-400">It combines local authentication, drag-and-drop board management, and a deliberately styled admin experience in a single offline-ready stack.</p>
        </div>
      </motion.section>

      <section className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.article
              key={card.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.08 + index * 0.08 }}
              className="rounded-[30px] border border-white/10 bg-[#121520]/88 p-6 shadow-card"
            >
              <div className="inline-flex rounded-2xl border border-accent/20 bg-accent/10 p-3 text-accentSoft">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-white">{card.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">{card.copy}</p>
            </motion.article>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.28 }}
          className="rounded-[30px] border border-white/10 bg-[#121520]/90 p-7 shadow-card"
        >
          <div className="text-xs uppercase tracking-[0.35em] text-slate-500">Tech stack</div>
          <div className="mt-6 space-y-4">
            {techStack.map((item) => (
              <div key={item.label} className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                <div className="text-sm uppercase tracking-[0.24em] text-slate-500">{item.label}</div>
                <div className="max-w-sm text-right text-sm text-slate-200">{item.value}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-sm text-slate-500">Version 1.0.0 · Local demo build · April 2026</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.36 }}
          className="rounded-[30px] border border-white/10 bg-[#121520]/90 p-7 shadow-card"
        >
          <div className="text-xs uppercase tracking-[0.35em] text-slate-500">Team</div>
          <div className="mt-6 space-y-4">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: 0.42 + index * 0.08 }}
                className="flex items-center gap-4 rounded-[26px] border border-white/10 bg-white/5 p-4"
              >
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${member.accent} text-lg font-semibold text-white`}>
                  {member.name
                    .split(' ')
                    .map((part) => part[0])
                    .join('')}
                </div>
                <div>
                  <div className="text-lg font-semibold text-white">{member.name}</div>
                  <div className="text-sm uppercase tracking-[0.22em] text-slate-500">{member.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
