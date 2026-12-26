import React from 'react';
import { AlertTriangle, Check, ShieldAlert } from 'lucide-react';
import { Button, PageIntro, Panel, Pill, Tone } from '../components/ui';
import { useAveriq } from '../context/AveriqContext';

function severityTone(severity: string): Tone {
  if (severity === 'critical') return 'danger';
  if (severity === 'warning') return 'warn';
  return 'accent';
}

export const SystemAlertsPage: React.FC = () => {
  const { alerts, acknowledgeAlert, setActiveSection } = useAveriq();

  const openCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="space-y-5">
      <PageIntro
        eyebrow="Watchdogs"
        title="System Alerts & Telemetry Anomalies"
        description="Automated watchdogs monitoring stale GPS pings, coordinate drift, unit delays and multi-emergency contention."
        icon={ShieldAlert}
        actions={
          <Pill tone={openCount > 0 ? 'danger' : 'ok'} dot>
            {openCount} unacknowledged
          </Pill>
        }
      />

      <div className="space-y-3">
        {alerts.map((alert) => {
          const tone = severityTone(alert.severity);
          return (
            <Panel
              key={alert.id}
              className={`p-4 transition-opacity ${alert.acknowledged ? 'opacity-60' : ''}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border ${
                      tone === 'danger'
                        ? 'border-danger/25 bg-danger/10 text-danger'
                        : tone === 'warn'
                        ? 'border-warn/25 bg-warn/10 text-warn'
                        : 'border-accent/25 bg-accent/10 text-accent'
                    }`}
                  >
                    <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone={tone}>{alert.type}</Pill>
                      <span className="font-mono-tech text-[11.5px] font-medium text-accent">
                        {alert.unitOrEntityId}
                      </span>
                      <span className="font-mono-tech text-[11px] text-faint">{alert.timestamp}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-ink">{alert.title}</h3>
                    <p className="max-w-3xl text-xs leading-relaxed text-muted">{alert.description}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setActiveSection(
                        alert.type === 'Hospital Capacity'
                          ? 'hospital-network'
                          : alert.type === 'Multi-Emergency Contention'
                          ? 'emergency-management'
                          : 'ambulance-fleet'
                      )
                    }
                  >
                    Inspect
                  </Button>
                  {!alert.acknowledged ? (
                    <Button
                      variant="primary"
                      size="sm"
                      icon={Check}
                      onClick={() => acknowledgeAlert(alert.id)}
                    >
                      Acknowledge
                    </Button>
                  ) : (
                    <Pill tone="ok" dot>
                      Acknowledged
                    </Pill>
                  )}
                </div>
              </div>
            </Panel>
          );
        })}
        {alerts.length === 0 && (
          <Panel className="px-5 py-10 text-center text-xs text-muted">
            No active system alerts. Watchdogs are monitoring all telemetry feeds.
          </Panel>
        )}
      </div>
    </div>
  );
};
