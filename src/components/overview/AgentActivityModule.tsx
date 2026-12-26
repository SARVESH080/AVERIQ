import React from 'react';
import {
  Ambulance,
  ArrowRight,
  Bot,
  BrainCircuit,
  CircleCheck,
  Clock,
  Hospital,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Pill, Skeleton, Tone } from '../ui';
import { useAveriq } from '../../context/AveriqContext';
import { AgentMonitorMetric, EmergencyCase } from '../../types/averiq';

const AGENTS: Array<{
  id: AgentMonitorMetric['id'];
  name: string;
  purpose: string;
  icon: LucideIcon;
}> = [
  {
    id: 'agent-01',
    name: 'Emergency Assessment Agent',
    purpose: 'Emergency severity and priority assessment.',
    icon: BrainCircuit,
  },
  {
    id: 'agent-02',
    name: 'Smart Ambulance Allocation Agent',
    purpose: 'Vehicle suitability, GPS reliability and ETA.',
    icon: Ambulance,
  },
  {
    id: 'agent-03',
    name: 'Hospital Coordination Agent',
    purpose: 'Hospital capacity and medical suitability.',
    icon: Hospital,
  },
];

type ProcessingState = 'Queued' | 'Analysing' | 'Completed' | 'Idle';

interface AgentRun {
  input: string;
  output: string;
  recommendation?: string;
  state: ProcessingState;
  processingMs?: number;
}

function buildRun(agentId: AgentMonitorMetric['id'], latest?: EmergencyCase): AgentRun {
  if (!latest) {
    return {
      input:
        agentId === 'agent-01'
          ? 'Incident type · location · symptoms'
          : agentId === 'agent-02'
          ? 'Verified units · GPS trust · traffic'
          : 'Beds · ICU · capability tier',
      output: 'Awaiting next emergency',
      state: 'Idle',
    };
  }
  if (agentId === 'agent-01') {
    return {
      input: `${latest.emergencyType} · ${latest.patientCount} patient${latest.patientCount > 1 ? 's' : ''} · ${latest.symptoms}`,
      output: `${latest.assessment.severityLabel} · ${latest.priority} priority · ${latest.assessment.requiredTier.join(
        ', '
      )}`,
      recommendation: latest.assessment.summary,
      state: latest.assessment.status,
      processingMs: latest.assessment.processingMs,
    };
  }
  if (agentId === 'agent-02') {
    const allocation = latest.allocation;
    return {
      input: `Available units · GPS trust · traffic factor`,
      output: `${allocation.recommendedCallsign} · ${allocation.estimatedArrivalMinutes} min ETA`,
      recommendation: allocation.explanation,
      state: allocation.status,
      processingMs: allocation.processingMs,
    };
  }
  return {
    input: `Capacity · ICU · specialised capability`,
    output: `${latest.hospitalMatch.recommendedHospitalName} · ${latest.hospitalMatch.transportMinutes} min transport`,
    recommendation: latest.hospitalMatch.explanation,
    state: latest.hospitalMatch.status,
    processingMs: latest.hospitalMatch.processingMs,
  };
}

const STATE_META: Record<ProcessingState, { label: string; tone: Tone }> = {
  Queued: { label: 'Queued', tone: 'neutral' },
  Analysing: { label: 'Analysing', tone: 'accent' },
  Completed: { label: 'Completed', tone: 'ok' },
  Idle: { label: 'Standby', tone: 'neutral' },
};

export const AgentActivityModule: React.FC = () => {
  const { agentMetrics, cases, setActiveSection } = useAveriq();
  const latestCase = cases[0];

  return (
    <section aria-labelledby="agent-activity-title" className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            id="agent-activity-title"
            className="flex items-center gap-2 text-[15px] font-semibold leading-6 text-ink"
          >
            <Bot className="h-[18px] w-[18px] shrink-0 text-accent" strokeWidth={1.8} />
            AI Agent Activity
          </h3>
          <p className="mt-1 text-[12px] leading-relaxed text-muted">
            Specialised agents assess, allocate and coordinate. They recommend — the dispatcher decides.
          </p>
        </div>
        <Pill tone="ok" dot className="shrink-0">
          3 online
        </Pill>
      </div>

      <ol className="divide-y divide-line rounded-[12px] border border-line bg-surface shadow-card">
        {AGENTS.map((agent) => {
          const metric = agentMetrics.find((m) => m.id === agent.id);
          if (!metric) return null;
          const run = buildRun(agent.id, latestCase);
          const stateMeta = STATE_META[run.state];
          const active = run.state === 'Analysing';
          const done = run.state === 'Completed';
          const Icon = agent.icon;
          return (
            <li key={agent.id} className="px-4 py-4">
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
                    active
                      ? 'bg-accent-soft text-accent-ink'
                      : done
                      ? 'bg-ok-soft text-ok-ink'
                      : 'bg-rail text-muted'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold leading-5 text-ink">{agent.name}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{agent.purpose}</p>
                    </div>
                    <Pill tone={stateMeta.tone} dot>
                      {stateMeta.label}
                    </Pill>
                  </div>

                  <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 rounded-[10px] border border-line bg-rail p-2.5">
                    <div className="min-w-0">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-faint">
                        Input
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
                        {run.input}
                      </span>
                    </div>
                    <ArrowRight className="mt-3.5 h-3.5 w-3.5 shrink-0 text-faint" strokeWidth={1.8} aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-faint">
                        Output
                      </span>
                      {active ? (
                        <span className="mt-1 block space-y-1.5" aria-hidden="true">
                          <Skeleton className="h-2.5 w-full" />
                          <Skeleton className="h-2.5 w-2/3" />
                        </span>
                      ) : (
                        <span className="mt-0.5 block text-[11px] font-medium leading-relaxed text-ink">
                          {run.output}
                        </span>
                      )}
                    </div>
                  </div>

                  {active && (
                    <span className="mt-2.5 block space-y-1.5" aria-hidden="true">
                      <Skeleton className="h-2.5 w-full" />
                      <Skeleton className="h-2.5 w-4/5" />
                    </span>
                  )}

                  {!active && run.recommendation && (
                    <p className="mt-2.5 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-muted">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} />
                      <span className="line-clamp-2">
                        <span className="font-medium text-ink">Recommendation: </span>
                        {run.recommendation}
                      </span>
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        active ? 'text-accent-ink' : done ? 'text-ok-ink' : 'text-muted'
                      }`}
                    >
                      {active ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" strokeWidth={1.8} />
                      ) : done ? (
                        <CircleCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
                      ) : (
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.8} />
                      )}
                      {stateMeta.label}
                      {done && run.processingMs ? ` · ${run.processingMs}ms` : ''}
                    </span>
                    <span className="font-mono text-[10.5px] text-faint">
                      Engine {metric.status.toLowerCase()} · {metric.tasksProcessed} tasks ·{' '}
                      {metric.avgLatencyMs}ms avg
                    </span>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={() => setActiveSection('agent-monitoring')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-ink transition-colors hover:text-accent-strong"
      >
        Open agent monitoring
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
      </button>
    </section>
  );
};
