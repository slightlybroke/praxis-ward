import { useScreen } from './game/store';
import { LandingScreen } from './components/screens/LandingScreen';
import { LibraryScreen } from './components/screens/LibraryScreen';
import { RouteProgress } from './components/ui/chrome';
import { lazy, Suspense } from 'react';
import { CorridorRoute } from './components/corridorRoute';
import { VoiceMetricsPanel } from './components/ui/VoiceMetricsPanel';
import { ProfileDialog } from './components/ui/ProfileDialog';

const EncounterScreen = lazy(() => import('./components/screens/EncounterScreen').then(m => ({ default: m.EncounterScreen })));
const DebriefScreen = lazy(() => import('./components/screens/DebriefScreen').then(m => ({ default: m.DebriefScreen })));
const HistoryScreen = lazy(() => import('./components/screens/HistoryScreen').then(m => ({ default: m.HistoryScreen })));
const OsceScreen = lazy(() => import('./components/screens/OsceScreen').then(m => ({ default: m.OsceScreen })));
const OsceResultScreen = lazy(() => import('./components/screens/OsceResultScreen').then(m => ({ default: m.OsceResultScreen })));

/** Top-level screen router. */
export default function App() {
  return <SimulatorApp />;
}

function SimulatorApp() {
  const screen = useScreen();
  return (
    <>
      <RouteProgress />
      <Suspense fallback={<div className="route-loading" role="status">Opening your practice space…</div>}>
        <ScreenView screen={screen} />
      </Suspense>
      <VoiceMetricsPanel />
      <ProfileDialog />
    </>
  );
}

function ScreenView({ screen }: { screen: ReturnType<typeof useScreen> }) {

  switch (screen) {
    case 'library':
      return <LibraryScreen />;
    case 'brief':
      return <LibraryScreen briefOpen />;
    case 'encounter':
      return <EncounterScreen />;
    case 'debrief':
      return <DebriefScreen />;
    case 'history':
      return <HistoryScreen />;
    case 'osce':
      return <OsceScreen />;
    case 'osceResult':
      return <OsceResultScreen />;
    case 'corridor':
      return <CorridorRoute fallback={<LibraryScreen />} />;
    default:
      return <LandingScreen />;
  }
}
