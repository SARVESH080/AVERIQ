import React from 'react';
import {
  Ambulance,
  ArrowRight,
  Building2,
  GitBranch,
  ShieldAlert,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { useAveriq } from '../context/AveriqContext';
import {
  DIFFERENTIATORS,
  IMPACT_AREAS,
  RESPONSIBLE_AI_NOTES,
} from '../data/platformContent';
import { Button, Pill } from '../components/ui';

const AREA_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'control-room': Siren,
  field: Ambulance,
  hospitals: Building2,
  concurrent: GitBranch,
};

const ROADMAP = [
  'Connect to live CAD dispatch, AVL/GPS feeds and hospital bed-management systems through adapter layers.',
  'Run structured tabletop evaluations with control-room dispatchers and emergency physicians.',
  'Add offline-tolerant operation and regional-language input for low-connectivity or high-volume periods.',
  'Extend the audit layer with outcome tracking so recommendations can be compared against real dispatch results.',
  'Align with clinical governance and data-protection requirements before any operational pilot.',
];

export const ImpactPage: React.FC = () => {
  const { setActiveSection } = useAveriq();

  return (
    <div className="space-y-20">
      <header className="max-w-3xl">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent/90">
          Innovation &amp; impact
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
          Built for the decisions that cannot wait.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Emergency dispatch is not one problem — it is a chain of trust, capability, capacity and
          timing problems. AVERIQ addresses them together, explains each recommendation, and leaves
          the final call with a human dispatcher.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Pill tone="accent">Emergency Response IQ</Pill>
          <Pill tone="accent">Smart ambulance allocation</Pill>
          <Pill tone="accent">GPS trust verification</Pill>
          <Pill tone="accent">Hospital coordination</Pill>
        </div>
      </header>

      {/* Impact areas */}
      <section aria-labelledby="areas-heading">
        <h2 id="areas-heading" className="font-display text-2xl font-bold tracking-tight text-ink">
          Who it changes things for
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          These are the intended operational effects of the design, not measured outcomes from a
          deployed service.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {IMPACT_AREAS.map((area) => {
            const Icon = AREA_ICONS[area.id] ?? Siren;
            return (
              <article key={area.id} className="rounded-[12px] border border-line bg-surface p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10">
                    <Icon className="h-5 w-5 text-accent" />
                  </span>
                  <Pill tone="neutral">{area.who}</Pill>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink">{area.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{area.body}</p>
                <ul className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs text-muted">
                  {area.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* Differentiator matrix */}
      <section aria-labelledby="matrix-heading">
        <h2 id="matrix-heading" className="font-display text-2xl font-bold tracking-tight text-ink">
          The gap, the approach and the effect
        </h2>
        <div className="mt-6 overflow-x-auto rounded-[12px] border border-line bg-surface">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-rail text-[11px] uppercase tracking-wider text-faint">
                <th className="px-4 py-3 font-semibold">Gap in conventional dispatch</th>
                <th className="px-4 py-3 font-semibold">What AVERIQ does</th>
                <th className="px-4 py-3 font-semibold">What it changes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {DIFFERENTIATORS.map((item, index) => (
                <tr key={item.id} className="align-top">
                  <td className="px-4 py-4">
                    <div className="flex items-start gap-2">
                      <span className="font-mono-tech text-[11px] font-bold text-accent">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <div className="font-semibold text-ink">{item.title}</div>
                        <div className="mt-1 leading-relaxed text-muted">{item.gap}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 leading-relaxed text-muted">{item.approach}</td>
                  <td className="px-4 py-4 leading-relaxed text-ok">{item.outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Responsible AI and limits */}
      <section aria-labelledby="responsible-heading">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-warn" />
          <h2
            id="responsible-heading"
            className="font-display text-2xl font-bold tracking-tight text-ink"
          >
            Responsible AI and honest limits
          </h2>
        </div>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          A system that touches emergency response has to be clear about what it is and what it is
          not.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {RESPONSIBLE_AI_NOTES.map((note, index) => (
            <div key={note.title} className="rounded-[12px] border border-line bg-surface p-5">
              <div className="flex items-center gap-2">
                <span className="font-mono-tech text-[11px] font-bold text-warn">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="text-sm font-semibold text-ink">{note.title}</h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{note.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roadmap */}
      <section
        aria-labelledby="roadmap-heading"
        className="rounded-[14px] border border-line bg-rail p-6 sm:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent/90">
              What comes next
            </div>
            <h2
              id="roadmap-heading"
              className="mt-2 font-display text-2xl font-bold tracking-tight text-ink"
            >
              From hackathon prototype to field pilot
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              AVERIQ is a working prototype. The path to real use runs through integration, field
              validation and governance — not just more features.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="primary" icon={ArrowRight} onClick={() => setActiveSection('overview')}>
                Try the live simulation
              </Button>
              <Button variant="secondary" onClick={() => setActiveSection('how-it-works')}>
                How it works
              </Button>
            </div>
          </div>
          <ol className="space-y-3">
            {ROADMAP.map((item, index) => (
              <li key={item} className="flex items-start gap-3 rounded-lg border border-line bg-surface px-4 py-3">
                <span className="font-mono-tech text-[11px] font-bold text-accent">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-sm leading-relaxed text-muted">{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
