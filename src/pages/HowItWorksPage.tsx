import React from 'react';
import {
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  Cpu,
  ListChecks,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAveriq } from '../context/AveriqContext';
import { ALLOCATION_MODEL } from '../engine/averiqEngine';
import { AGENT_BLUEPRINTS, WORKFLOW_STEPS } from '../data/platformContent';
import { Button, Panel, Pill } from '../components/ui';

const AGENT_TONES: Record<string, { pill: 'accent' | 'info' | 'ok'; step: string }> = {
  'agent-01': { pill: 'accent', step: '02' },
  'agent-02': { pill: 'info', step: '03–04' },
  'agent-03': { pill: 'ok', step: '05' },
};

export const HowItWorksPage: React.FC = () => {
  const { setActiveSection } = useAveriq();

  return (
    <div className="space-y-20">
      <header className="max-w-3xl">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent/90">
          How AVERIQ works
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
          One call. Three agents. One accountable decision.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          AVERIQ is a deterministic decision-support engine for emergency dispatch. Each agent
          answers one question and hands a structured result to the next. A human dispatcher reviews
          the combined recommendation before anything is dispatched.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Pill tone="accent" dot>
            Rules engine · no external LLM calls
          </Pill>
          <Pill tone="ok" dot>
            Every score traceable
          </Pill>
          <Pill tone="warn" dot>
            Human approval required
          </Pill>
        </div>
      </header>

      {/* Agent blueprints */}
      <section aria-labelledby="agents-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="agents-heading" className="font-display text-2xl font-bold tracking-tight text-ink">
              The three agents
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Each card shows the question an agent answers, what it receives, how it reasons and what
              it passes on.
            </p>
          </div>
          <Pill tone="neutral">Steps 02 → 05 of the workflow</Pill>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {AGENT_BLUEPRINTS.map((agent, index) => {
            const tone = AGENT_TONES[agent.id];
            const nextAgent = AGENT_BLUEPRINTS[index + 1];
            return (
              <Panel key={agent.id} className="flex flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Pill tone={tone.pill}>{agent.code}</Pill>
                    <span className="font-mono-tech text-[11px] text-faint">Step {tone.step}</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-ink">
                    {agent.name}
                  </h3>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-accent">
                    “{agent.question}”
                  </p>

                  <div className="mt-5 space-y-4 text-xs leading-relaxed">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                        Input
                      </div>
                      <ul className="mt-1.5 space-y-1 text-muted">
                        {agent.input.map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-faint" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                        Processing
                      </div>
                      <ul className="mt-1.5 space-y-1.5 text-muted">
                        {agent.processing.map((item, i) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-0.5 font-mono-tech text-[10px] font-bold text-accent">
                              {i + 1}
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-lg border border-line bg-rail p-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                        Output
                      </div>
                      <ul className="mt-1.5 space-y-1 text-ink/90">
                        {agent.output.map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-ok" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {nextAgent && (
                    <div className="mt-4 flex items-center gap-1.5 border-t border-line pt-3 text-[11px] font-medium text-muted">
                      <ArrowRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      Hands off to {nextAgent.code}
                    </div>
                  )}
                </Panel>
            );
          })}
        </div>
      </section>

      {/* Workflow timeline */}
      <section aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="font-display text-2xl font-bold tracking-tight text-ink">
          Step by step, from call to dispatch
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          The same sequence runs every time an emergency is registered in the simulation. Each step
          has a defined input and a defined output so it can be inspected or replaced.
        </p>

        <ol className="mt-6 space-y-3">
          {WORKFLOW_STEPS.map((step, index) => (
            <li key={step.step} className="relative rounded-[12px] border border-line bg-surface p-5 sm:pl-6">
              <div className="grid gap-4 md:grid-cols-[200px_1fr_1fr] md:gap-6">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-accent/35 bg-accent/10 font-mono-tech text-[11px] font-bold text-accent">
                      {step.step}
                    </span>
                    <h3 className="font-display text-lg font-semibold text-ink">{step.title}</h3>
                  </div>
                  <p className="mt-2 text-xs font-medium text-muted">{step.owner}</p>
                </div>
                <p className="text-sm leading-relaxed text-muted md:border-l md:border-line md:pl-6">
                  {step.summary}
                </p>
                <dl className="space-y-2 text-xs leading-relaxed md:border-l md:border-line md:pl-6">
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                      Input
                    </dt>
                    <dd className="mt-0.5 text-muted">{step.input}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                      Output
                    </dt>
                    <dd className="mt-0.5 text-ink/90">{step.output}</dd>
                  </div>
                </dl>
              </div>
              {index < WORKFLOW_STEPS.length - 1 && (
                <ArrowDown
                  className="absolute -bottom-[15px] left-8 hidden h-4 w-4 text-faint md:block"
                  aria-hidden="true"
                />
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Scoring model */}
      <section
        aria-labelledby="model-heading"
        className="rounded-[14px] border border-line bg-rail p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10">
            <ListChecks className="h-4 w-4 text-accent" />
          </span>
          <div>
            <h2 id="model-heading" className="font-display text-2xl font-bold tracking-tight text-ink">
              The allocation model, in the open
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Agent 02 does not pick “the closest”. It scores every verified, available ambulance with
              three weighted factors. The weights below are the same constants the engine uses.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              label: 'Clinical suitability',
              weight: Math.round(ALLOCATION_MODEL.suitabilityWeight * 100),
              body: 'How well the unit tier (ALS Cardiac, ALS Trauma, MICU, BLS) matches the emergency type and priority.',
            },
            {
              label: 'GPS trust',
              weight: Math.round(ALLOCATION_MODEL.gpsTrustWeight * 100),
              body: `The unit’s verified trust score. Below ${ALLOCATION_MODEL.gpsTrustThreshold}% — or anything not marked Verified — the unit is quarantined and never scored.`,
            },
            {
              label: 'Response ETA',
              weight: Math.round(ALLOCATION_MODEL.etaWeight * 100),
              body: 'Traffic-adjusted arrival time from the verified position, converted into a 0–100 speed score.',
            },
          ].map((factor) => (
            <div key={factor.label} className="rounded-[12px] border border-line bg-surface p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">{factor.label}</h3>
                <span className="font-mono-tech text-2xl font-bold text-accent">{factor.weight}%</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">{factor.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-[12px] border border-line bg-canvas p-4 font-mono-tech text-[11px] leading-relaxed text-muted sm:text-xs">
          <div>
            <span className="text-accent">ETA</span> = max(3, round(distance_km × 2.15 × traffic_factor + 1.5))
            minutes
          </div>
          <div className="mt-1">
            <span className="text-accent">ETA score</span> = max(0, 100 − ETA × 3.8)
          </div>
          <div className="mt-1">
            <span className="text-accent">Composite</span> = suitability × 0.42 + gps_trust × 0.28 +
            eta_score × 0.30
          </div>
          <div className="mt-2 text-[11px] text-faint">
            Eligibility gate: status = Available AND gps_status = Verified AND gps_trust ≥ 70. Units
            committed to another emergency are excluded.
          </div>
        </div>
      </section>

      {/* Human oversight */}
      <section aria-labelledby="oversight-heading">
        <h2
          id="oversight-heading"
          className="font-display text-2xl font-bold tracking-tight text-ink"
        >
          The dispatcher is the final authority
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'Approve',
              tone: 'border-ok/30',
              text: 'Accepts the AI recommendation as-is. The unit is locked, the hospital receives an inbound reservation and the decision is journaled.',
            },
            {
              title: 'Override',
              tone: 'border-warn/30',
              text: 'Chooses a different ambulance or hospital and records a rationale. The override is stored next to the original recommendation.',
            },
            {
              title: 'Reject',
              tone: 'border-danger/30',
              text: 'Declines the recommendation so no unit is dispatched. The case stays in the audit trail and can be reopened for a second review.',
            },
          ].map((action) => (
            <div key={action.title} className={`rounded-[12px] border bg-surface p-5 ${action.tone}`}>
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <UserCheck className="h-4 w-4 text-accent" />
                {action.title}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{action.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-[12px] border border-line bg-surface px-5 py-4">
          <ShieldCheck className="h-5 w-5 shrink-0 text-ok" />
          <p className="flex-1 text-xs leading-relaxed text-muted">
            AVERIQ never dispatches on its own. The engine handles verification, calculation and
            explanation; a human handles the decision.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" icon={Cpu} onClick={() => setActiveSection('overview')}>
              Open the live dashboard
            </Button>
            <Button variant="secondary" icon={ArrowRight} onClick={() => setActiveSection('impact')}>
              Innovation &amp; impact
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
