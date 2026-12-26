import React from 'react';
import {
  ArrowRight,
  Cpu,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Timer,
  UserCheck,
} from 'lucide-react';
import { Button, PageIntro, Panel, PanelHeader, Pill, Tone } from '../components/ui';
import { useAveriq } from '../context/AveriqContext';
import { AGENT_BLUEPRINTS } from '../data/platformContent';

function statusTone(status: string): Tone {
  if (status === 'Processing') return 'accent';
  if (status === 'Reassigning') return 'warn';
  if (status === 'Active Verification') return 'ok';
  return 'neutral';
}

const HANDOFF_CHAIN = [
  { label: 'Emergency input', detail: 'Location, type, symptoms' },
  { label: 'Agent 01', detail: 'Severity & required tier' },
  { label: 'Agent 02', detail: 'Verified unit & ETA' },
  { label: 'Agent 03', detail: 'Receiving hospital' },
  { label: 'Dispatcher gate', detail: 'Approve · override · reject' },
];

export const AgentMonitoringPage: React.FC = () => {
  const { agentMetrics, agentComms, pipeline, cases, setActiveSection } = useAveriq();

  const latestCase = cases[0];

  const recentTimeline =
    pipeline.timeline.length > 0
      ? pipeline.timeline
      : [
          {
            agent: 'Agent 01 — Emergency Assessment',
            detail:
              latestCase?.assessment.summary ?? 'Evaluated clinical severity & priority tier',
            time: latestCase?.registeredAt ?? '20:24:11',
            status: 'done' as const,
          },
          {
            agent: 'Agent 02 — Smart Ambulance Allocation',
            detail:
              latestCase?.allocation.explanation ?? 'Verified GPS trust scores & computed optimal ETA',
            time: latestCase?.registeredAt ?? '20:24:12',
            status: 'done' as const,
          },
          {
            agent: 'Agent 03 — Hospital Coordination',
            detail: latestCase?.hospitalMatch.explanation ?? 'Matched ICU & trauma capacity',
            time: latestCase?.registeredAt ?? '20:24:14',
            status: 'done' as const,
          },
        ];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Decision pipeline"
        title="AI Agent Monitoring"
        description="Each specialised agent has one job, a defined input and a structured output. Follow the handoffs, the live metrics and the decision timeline of the rules engine."
        icon={Cpu}
        actions={
          <>
            <Pill tone="ok" dot>
              Deterministic rules engine · no external LLM calls
            </Pill>
            <Button variant="secondary" size="sm" onClick={() => setActiveSection('how-it-works')}>
              Agent guide
            </Button>
          </>
        }
      />

      {/* Handoff chain */}
      <Panel>
        <PanelHeader
          title="Chain of custody for a decision"
          description="An emergency passes through three agents in sequence before reaching the dispatcher."
          icon={Sparkles}
        />
        <ol className="flex flex-col gap-2 p-4 lg:flex-row lg:items-stretch">
          {HANDOFF_CHAIN.map((node, index) => {
            const isAgent = node.label.startsWith('Agent');
            const isGate = node.label === 'Dispatcher gate';
            return (
              <React.Fragment key={node.label}>
                <li
                  className={`flex flex-1 flex-col justify-center rounded-lg border px-3.5 py-3 ${
                    isGate
                      ? 'border-warn/35 bg-warn/5'
                      : isAgent
                      ? 'border-accent/30 bg-accent/5'
                      : 'border-line bg-rail'
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                    {isGate && <UserCheck className="h-3.5 w-3.5 text-warn" />}
                    {node.label}
                  </span>
                  <span className="mt-0.5 text-[11px] text-muted">{node.detail}</span>
                </li>
                {index < HANDOFF_CHAIN.length - 1 && (
                  <li className="flex items-center justify-center" aria-hidden="true">
                    <ArrowRight className="hidden h-4 w-4 text-faint lg:block" />
                  </li>
                )}
              </React.Fragment>
            );
          })}
        </ol>
      </Panel>

      {/* Agent cards with input / process / output */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {AGENT_BLUEPRINTS.map((blueprint) => {
          const metric = agentMetrics.find((m) => m.id === blueprint.id);
          if (!metric) return null;
          const tone = statusTone(metric.status);
          const isBusy = metric.status === 'Processing' || metric.status === 'Reassigning';
          return (
            <Panel
              key={blueprint.id}
              className={`flex flex-col p-5 transition ${isBusy ? 'border-accent/60' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-accent/15 px-2 py-0.5 font-mono-tech text-[11px] font-bold text-accent">
                  {blueprint.code}
                </span>
                <Pill tone={tone} dot>
                  {metric.status}
                </Pill>
              </div>

              <h3 className="mt-3 font-display text-base font-semibold text-ink">{metric.name}</h3>
              <p className="mt-0.5 text-xs text-muted">{metric.role}</p>
              <p className="mt-3 text-xs font-medium leading-relaxed text-accent">“{blueprint.question}”</p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] leading-relaxed">
                <div className="rounded-lg border border-line bg-rail p-3">
                  <div className="font-semibold uppercase tracking-wider text-faint">Input</div>
                  <ul className="mt-1.5 space-y-1 text-muted">
                    {blueprint.input.slice(0, 3).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-line bg-rail p-3">
                  <div className="font-semibold uppercase tracking-wider text-faint">Output</div>
                  <ul className="mt-1.5 space-y-1 text-ink/85">
                    {blueprint.output.slice(0, 3).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-line bg-rail p-3 text-center">
                <div>
                  <div className="font-mono-tech text-lg font-bold text-ink">
                    {metric.tasksProcessed}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-faint">Tasks</div>
                </div>
                <div>
                  <div className="font-mono-tech text-lg font-bold text-ink">
                    {metric.avgLatencyMs}
                    <span className="text-[10px] font-medium text-faint">ms</span>
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-faint">Avg latency</div>
                </div>
                <div>
                  <div className="font-mono-tech text-sm font-bold text-ok">
                    {metric.keyMetricValue}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-faint">
                    {metric.keyMetricLabel}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex-1">
                <div className="flex items-center justify-between text-[11px] text-faint">
                  <span className="font-semibold uppercase tracking-wider">Latest decision</span>
                  <span className="font-mono-tech">{metric.latestTimestamp}</span>
                </div>
                <p className="mt-1.5 rounded-lg border border-line bg-rail p-3 text-xs leading-relaxed text-muted">
                  {metric.latestDecision}
                </p>
              </div>
            </Panel>
          );
        })}
      </div>

      {/* Processing timeline + Inter-agent communication bus */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Panel className="xl:col-span-5">
          <PanelHeader
            title="Latest processing timeline"
            description="Live status of the most recent pipeline run."
            icon={Timer}
          />
          <div className="space-y-4 p-5">
            {recentTimeline.map((step, index) => (
              <div key={index} className="relative pl-6">
                {index < recentTimeline.length - 1 && (
                  <div className="absolute left-[7px] top-4 h-full w-px bg-line" />
                )}
                <div
                  className={`absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-2 ${
                    step.status === 'done'
                      ? 'border-ok bg-ok/20'
                      : step.status === 'active'
                      ? 'border-accent bg-accent/20'
                      : 'border-line-strong bg-rail'
                  }`}
                />
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">{step.agent}</span>
                  <span className="font-mono-tech text-[11px] text-faint">{step.time}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">{step.detail}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-line px-5 py-3">
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-faint">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" />
              Agents only recommend. Unit assignment, hospital reservation and reassignment each pass
              through the dispatcher approval gate.
            </p>
          </div>
        </Panel>

        <Panel className="xl:col-span-7">
          <PanelHeader
            title="Communication between agents"
            description="Structured handoff packets exchanged for each emergency."
            icon={MessageSquare}
            action={<Pill tone="neutral">{agentComms.length} packets</Pill>}
          />
          <div className="max-h-[420px] space-y-2.5 overflow-y-auto p-4">
            {agentComms.map((comm) => (
              <div key={comm.id} className="rounded-lg border border-line bg-rail p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-mono-tech">
                    <span className="font-semibold text-accent">{comm.from}</span>
                    <ArrowRight className="h-3 w-3 text-faint" />
                    <span className="font-semibold text-info">{comm.to}</span>
                    <span className="ml-1 rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] text-muted">
                      {comm.tag}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-tech text-[11px] text-faint">
                    <span className="text-muted">{comm.emergencyId}</span>
                    <span>{comm.timestamp}</span>
                  </div>
                </div>
                <p className="mt-1.5 leading-relaxed text-muted">{comm.message}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
};
