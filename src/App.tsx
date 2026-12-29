import React, { useState } from 'react';
import { GameFilterConfig, GameRoute } from './types';
import { usePlayerProgress } from './hooks/usePlayerProgress';
import { Navbar } from './components/Navbar';
import { LobbyView } from './components/LobbyView';
import { ProgressView } from './components/ProgressView';
import { CollectionView } from './components/CollectionView';
import { CodexView } from './components/CodexView';
import { BossRaidGame } from './games/BossRaidGame';
import { FruitFusionGame } from './games/FruitFusionGame';
import { GrandLineGame } from './games/GrandLineGame';
import { FruitSlicerGame } from './games/FruitSlicerGame';
import { AwakeningCipherGame } from './games/AwakeningCipherGame';

export function App() {
  const [route, setRoute] = useState<GameRoute>('lobby');
  const [launchFilter, setLaunchFilter] = useState<GameFilterConfig | undefined>(undefined);

  const {
    progress,
    recordAnswer,
    addRewards,
    unlockFruit,
    equipFruit,
    awakenFruit,
    updateHighScore,
    toggleSound,
    resetProgress,
  } = usePlayerProgress();

  const navigate = (nextRoute: GameRoute) => {
    setLaunchFilter(undefined);
    setRoute(nextRoute);
  };

  const launchGameWithFilter = (nextRoute: GameRoute, filter: GameFilterConfig) => {
    setLaunchFilter(filter);
    setRoute(nextRoute);
  };

  const goLobby = () => navigate('lobby');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        route={route}
        onNavigate={navigate}
        progress={progress}
        onToggleSound={toggleSound}
      />

      <main style={{ flex: 1 }}>
        {route === 'lobby' && <LobbyView progress={progress} onNavigate={navigate} />}

        {route === 'progress' && (
          <ProgressView
            progress={progress}
            onRecordAnswer={recordAnswer}
            onLaunchGameWithFilter={launchGameWithFilter}
            onResetProgress={resetProgress}
          />
        )}

        {route === 'collection' && (
          <CollectionView progress={progress} onEquip={equipFruit} onUnlock={unlockFruit} />
        )}
        {route === 'codex' && <CodexView progress={progress} />}

        {route === 'boss-raid' && (
          <BossRaidGame
            progress={progress}
            initialFilter={launchFilter}
            onBack={goLobby}
            onRecordAnswer={recordAnswer}
            onAddRewards={addRewards}
            onRaidWin={() => updateHighScore('bossRaidsWon', 1, 'inc')}
          />
        )}

        {route === 'fruit-fusion' && (
          <FruitFusionGame
            progress={progress}
            initialFilter={launchFilter}
            onBack={goLobby}
            onRecordAnswer={recordAnswer}
            onAddRewards={addRewards}
            onBestScore={(s) => updateHighScore('fusionBestScore', s, 'max')}
          />
        )}

        {route === 'grand-line' && (
          <GrandLineGame
            progress={progress}
            onBack={goLobby}
            onRecordAnswer={recordAnswer}
            onAddRewards={addRewards}
            onIslandsCleared={(c) => updateHighScore('grandLineIslandsCleared', c, 'max')}
          />
        )}

        {route === 'fruit-slicer' && (
          <FruitSlicerGame
            progress={progress}
            initialFilter={launchFilter}
            onBack={goLobby}
            onRecordAnswer={recordAnswer}
            onBestScore={(s) => updateHighScore('slicerBestScore', s, 'max')}
          />
        )}

        {route === 'awakening-cipher' && (
          <AwakeningCipherGame
            progress={progress}
            initialFilter={launchFilter}
            onBack={goLobby}
            onRecordAnswer={recordAnswer}
            onAddRewards={addRewards}
            onAwakenFruit={awakenFruit}
          />
        )}
      </main>
    </div>
  );
}

export default App;
