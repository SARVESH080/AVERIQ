export interface WorkflowStep {
  step: string;
  title: string;
  owner: string;
  summary: string;
  input: string;
  output: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: '01',
    title: 'Report',
    owner: 'Control room dispatcher',
    summary:
      'An emergency call is logged with location, emergency type, symptoms and patient count. AVERIQ turns the address into a position on the sector grid.',
    input: 'Address or landmark, emergency type, symptoms, patient count, scene notes',
    output: 'Emergency case with a unique ID, zone and map coordinates',
  },
  {
    step: '02',
    title: 'Assess',
    owner: 'Agent 01 · Emergency Assessment',
    summary:
      'Symptoms and context are converted into a severity index, a priority level, required ambulance tiers and clinical tags.',
    input: 'Emergency case, symptoms, patient count',
    output: 'Priority (Critical / High / Medium / Low), 1–10 severity score, required ambulance tier',
  },
  {
    step: '03',
    title: 'Verify',
    owner: 'Telemetry Guard + Agent 02',
    summary:
      'Every ambulance carries a GPS Trust Score. Stale pings, coordinate drift and unit availability are checked before a unit can be considered.',
    input: 'Live fleet positions, ping freshness, reported vs verified coordinates',
    output: 'Verified, stale or drifting units — anything suspicious is quarantined from auto-allocation',
  },
  {
    step: '04',
    title: 'Allocate',
    owner: 'Agent 02 · Smart Allocation',
    summary:
      'Eligible units are scored on clinical suitability (42%), GPS trust (28%) and traffic-adjusted response ETA (30%). Units already committed are locked out.',
    input: 'Verified fleet, required tier, scene position, active assignments',
    output: 'Recommended ambulance with a factor-by-factor explanation and ranked alternatives',
  },
  {
    step: '05',
    title: 'Route',
    owner: 'Agent 03 · Hospital Coordination',
    summary:
      'Hospitals are matched on specialty capability, ICU and emergency bed capacity, transport distance and load across concurrent incidents.',
    input: 'Emergency type, priority, patient count, hospital capacity snapshot',
    output: 'Recommended receiving hospital with transport time and capacity rationale',
  },
  {
    step: '06',
    title: 'Decide',
    owner: 'Human dispatcher',
    summary:
      'The dispatcher reviews the recommendation and approves, overrides with a reason, or rejects it. Nothing is dispatched without a human decision.',
    input: 'Combined recommendation from all three agents',
    output: 'Dispatched unit and hospital, or a rejection record — every action stored in the decision journal',
  },
];

export interface AgentBlueprint {
  id: 'agent-01' | 'agent-02' | 'agent-03';
  code: string;
  name: string;
  question: string;
  input: string[];
  processing: string[];
  output: string[];
}

export const AGENT_BLUEPRINTS: AgentBlueprint[] = [
  {
    id: 'agent-01',
    code: 'AGENT 01',
    name: 'Emergency Assessment Agent',
    question: 'How serious is this incident, and what level of care does it need?',
    input: ['Emergency type', 'Symptoms and scene notes', 'Number of patients'],
    processing: [
      'Scans symptoms for critical and high-severity clinical indicators',
      'Weighs emergency type, indicator matches and patient count into a 1–10 severity index',
      'Maps severity to a priority level, required ambulance tiers and clinical tags',
    ],
    output: [
      'Severity score and priority level',
      'Required ambulance tier (ALS Cardiac, ALS Trauma, MICU, BLS)',
      'Triage summary and clinical tags passed to Agent 02',
    ],
  },
  {
    id: 'agent-02',
    code: 'AGENT 02',
    name: 'Smart Ambulance Allocation Agent',
    question: 'Which verified ambulance can give the right care soonest?',
    input: ['Triage output from Agent 01', 'Fleet positions and ping freshness', 'Unit status and assignment locks'],
    processing: [
      'Quarantines any unit below 70% GPS trust or without a verified fix',
      'Scores every eligible unit: clinical suitability 42%, GPS trust 28%, response ETA 30%',
      'Skips units already committed to another emergency and records the naive nearest alternative',
    ],
    output: [
      'Recommended ambulance with composite score',
      'Per-factor score breakdown and ranked alternatives',
      'GPS anomalies detected and reasons for excluding units',
    ],
  },
  {
    id: 'agent-03',
    code: 'AGENT 03',
    name: 'Hospital Coordination Agent',
    question: 'Which hospital can actually treat this patient right now?',
    input: ['Emergency type and priority', 'Patient count', 'Hospital beds, ICU capacity and specialties'],
    processing: [
      'Checks that the hospital supports the emergency type and has an appropriate capability tier',
      'Verifies open emergency beds and ICU capacity for the patient load',
      'Balances distance, specialty fit and load across concurrent incidents',
    ],
    output: [
      'Recommended receiving hospital',
      'Match score, transport time and capacity rationale',
      'Ranked hospital alternatives',
    ],
  },
];

export interface Differentiator {
  id: string;
  title: string;
  gap: string;
  approach: string;
  outcome: string;
}

export const DIFFERENTIATORS: Differentiator[] = [
  {
    id: 'gps-trust',
    title: 'Trust the position before dispatching',
    gap: 'Raw GPS, multipath errors and stale pings can place an ambulance where it is not.',
    approach:
      'Every unit carries a GPS Trust Score. Units below 70% — or without a verified fix — are quarantined from auto-allocation, and drift is drawn as a ghost ping beside the verified position.',
    outcome: 'Stops “phantom nearest” dispatches before a vehicle is sent in the wrong direction.',
  },
  {
    id: 'capability',
    title: 'Capability-aware allocation',
    gap: 'Distance-only dispatch sends whichever vehicle is closest, even if it lacks the equipment the patient needs.',
    approach:
      'Agent 02 scores each eligible unit on clinical suitability (42%), GPS trust (28%) and traffic-adjusted response ETA (30%).',
    outcome: 'The right level of care arrives first, instead of a handover to a second unit.',
  },
  {
    id: 'explainable',
    title: 'Explainable recommendations',
    gap: 'A bare “unit selected” message gives a dispatcher no reason to trust or challenge it.',
    approach:
      'Each recommendation shows its per-factor score contributions, the ranked alternatives, and why closer units were skipped or quarantined.',
    outcome: 'Dispatchers can justify, challenge and audit every dispatch decision.',
  },
  {
    id: 'multi-emergency',
    title: 'Multi-emergency optimisation',
    gap: 'Two simultaneous calls can both be recommended the same “best” unit.',
    approach:
      'Agent 02 locks committed units, detects contention, re-scores the remaining fleet and load-balances hospital choice across concurrent incidents.',
    outcome: 'Concurrent emergencies get distinct, conflict-free assignments.',
  },
  {
    id: 'hospital',
    title: 'Hospital capacity matching',
    gap: 'The nearest hospital may have no ICU bed, no cath lab and no trauma theatre.',
    approach:
      'Agent 03 matches emergency type, capability tier, ICU and emergency bed availability, transport distance and current load.',
    outcome: 'Patients are routed to a facility that can actually treat them on arrival.',
  },
  {
    id: 'reassignment',
    title: 'Re-verification when plans break',
    gap: 'Traffic, breakdowns and corridor delays degrade an ETA after dispatch.',
    approach:
      'When an assigned unit is delayed, Agent 02 re-evaluates the verified fleet and proposes a replacement — clearly showing old ETA versus new ETA.',
    outcome: 'Delays trigger a checked fallback rather than a silent late arrival.',
  },
  {
    id: 'human',
    title: 'Human-supervised by design',
    gap: 'Life-critical dispatch should not be handed to an autonomous black box.',
    approach:
      'AVERIQ recommends. A dispatcher approves, overrides with a reason, or rejects. Every action is written to a decision journal and audit trail.',
    outcome: 'Automation speeds the decision up; accountability stays with a person.',
  },
];

export interface ImpactArea {
  id: string;
  title: string;
  who: string;
  body: string;
  points: string[];
}

export const IMPACT_AREAS: ImpactArea[] = [
  {
    id: 'control-room',
    title: 'Emergency control rooms',
    who: '108 / 112 dispatchers',
    body: 'A single recommendation combines triage, fleet reliability, ETA and hospital capacity, instead of stitching four systems together under time pressure.',
    points: [
      'One screen from call registration to dispatch decision',
      'Explicit reasons behind each recommendation',
      'Approval, override and rejection all recorded',
    ],
  },
  {
    id: 'field',
    title: 'Fleet operations',
    who: 'Ambulance managers and fleet supervisors',
    body: 'Telemetry problems surface as alerts before they affect a dispatch, and every unit has a readable readiness and GPS-trust picture.',
    points: [
      'Quarantine of stale or drifting GPS feeds',
      'Clear view of available, busy and delayed units',
      'Fallback unit proposed the moment a delay is reported',
    ],
  },
  {
    id: 'hospitals',
    title: 'Hospital coordination',
    who: 'Receiving hospitals and trauma networks',
    body: 'Patients are routed using specialty and live capacity rather than proximity alone, with load spread across the network.',
    points: [
      'ICU and bed capacity considered per patient',
      'Specialty fit checked against the emergency type',
      'Alternative hospitals ranked for the dispatcher',
    ],
  },
  {
    id: 'concurrent',
    title: 'Concurrent and mass-casualty incidents',
    who: 'Regional command and disaster response',
    body: 'When demand spikes, the optimiser resolves competing claims on the same units and hospitals instead of letting each call compete blindly.',
    points: [
      'Contention detected across active cases',
      'Committed units locked to their incidents',
      'Hospital load balanced across simultaneous patients',
    ],
  },
];

export const RESPONSIBLE_AI_NOTES: Array<{ title: string; body: string }> = [
  {
    title: 'Deterministic and inspectable',
    body: 'AVERIQ is a transparent rules engine running inside this browser simulation. There are no external LLM calls, so every result can be traced to a rule and a score.',
  },
  {
    title: 'Human authority is final',
    body: 'The system never dispatches a vehicle on its own. Approvals, overrides and rejections are performed by a dispatcher and stored with a reason and timestamp.',
  },
  {
    title: 'Demonstration data only',
    body: 'Incidents, fleet telemetry and hospital capacity in this prototype are simulated. GPS trust scores are simulation inputs that the engine reasons over — not live GNSS measurements.',
  },
  {
    title: 'What production would require',
    body: 'Real CAD, AVL/GPS and hospital bed-management integrations, field validation with dispatchers, offline resilience, local-language support and clinical governance before any operational use.',
  },
];
