import React from 'react';
import { Layout } from './components/Layout';
import { MarketingShell } from './components/MarketingShell';
import { AveriqProvider, useAveriq } from './context/AveriqContext';
import { AgentMonitoringPage } from './pages/AgentMonitoringPage';
import { AmbulanceFleetPage } from './pages/AmbulanceFleetPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DispatchHistoryPage } from './pages/DispatchHistoryPage';
import { EmergencyManagementPage } from './pages/EmergencyManagementPage';
import { GpsTrustPage } from './pages/GpsTrustPage';
import { HospitalNetworkPage } from './pages/HospitalNetworkPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { ImpactPage } from './pages/ImpactPage';
import { LandingPage } from './pages/LandingPage';
import { MultiEmergencyPage } from './pages/MultiEmergencyPage';
import { OverviewPage } from './pages/OverviewPage';
import { SystemAlertsPage } from './pages/SystemAlertsPage';
import { MARKETING_SECTIONS } from './types/averiq';

const ActiveView: React.FC = () => {
  const { activeSection } = useAveriq();

  switch (activeSection) {
    case 'home':
      return <LandingPage />;
    case 'how-it-works':
      return <HowItWorksPage />;
    case 'impact':
      return <ImpactPage />;
    case 'overview':
      return <OverviewPage />;
    case 'emergency-management':
      return <EmergencyManagementPage />;
    case 'multi-emergency':
      return <MultiEmergencyPage />;
    case 'ambulance-fleet':
      return <AmbulanceFleetPage />;
    case 'hospital-network':
      return <HospitalNetworkPage />;
    case 'gps-trust':
      return <GpsTrustPage />;
    case 'agent-monitoring':
      return <AgentMonitoringPage />;
    case 'dispatch-history':
      return <DispatchHistoryPage />;
    case 'system-alerts':
      return <SystemAlertsPage />;
    case 'analytics':
      return <AnalyticsPage />;
    default:
      return <LandingPage />;
  }
};

const AppShell: React.FC = () => {
  const { activeSection } = useAveriq();
  const isMarketing = MARKETING_SECTIONS.includes(activeSection);

  if (isMarketing) {
    return (
      <MarketingShell>
        <ActiveView />
      </MarketingShell>
    );
  }

  return (
    <Layout>
      <ActiveView />
    </Layout>
  );
};

export function App() {
  return (
    <AveriqProvider>
      <AppShell />
    </AveriqProvider>
  );
}

export default App;
