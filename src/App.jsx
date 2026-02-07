import { GameProvider, useGame } from './context/GameContext';
import BootSequence from './components/BootSequence';
import MainTerminal from './components/MainTerminal';
import PossessedMode from './components/PossessedMode';
import RecoveryChallenge from './components/RecoveryChallenge';
import './index.css';

function AppContent() {
  const { state, actions } = useGame();

  // Handle boot complete
  const handleBootComplete = () => {
    actions.setScreen('main');
  };

  // Handle recovery success
  const handleRecoverySuccess = () => {
    actions.resetSanity();
    actions.setScreen('main');
  };

  // Render current screen
  const renderScreen = () => {
    switch (state.screen) {
      case 'boot':
        return <BootSequence onComplete={handleBootComplete} />;
      case 'main':
        return <MainTerminal />;
      case 'possessed':
        return <PossessedMode timeRemaining={state.possessionTimeLeft} />;
      case 'recovery':
        return <RecoveryChallenge onSuccess={handleRecoverySuccess} />;
      default:
        return <BootSequence onComplete={handleBootComplete} />;
    }
  };

  return (
    <div className={`app ${state.isPossessed || state.screen === 'possessed' ? 'possessed' : ''}`}>
      {renderScreen()}
    </div>
  );
}

function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}

export default App;
