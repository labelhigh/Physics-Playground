import React, { useState, useCallback } from 'react';
import { WorldSettings, BallProperties, GroundType, ObstacleType } from './types';
import BallSpawner from './components/BallSpawner';
import ControlPanel from './components/ControlPanel';
import PhysicsCanvas from './components/PhysicsCanvas';

const App: React.FC = () => {
  const [worldSettings, setWorldSettings] = useState<WorldSettings>({
    gravity: 1,
    airResistance: 0.01,
    timeScale: 1,
  });

  const [ballProperties, setBallProperties] = useState<BallProperties>({
    friction: 0.1,
    bounciness: 0.7,
    mass: 5,
    appearance: 'default',
  });
  
  const [groundType, setGroundType] = useState<GroundType>(GroundType.Flat);

  const [ballsToAdd, setBallsToAdd] = useState<{ count: number; id: number }>({ count: 0, id: 0 });
  const [obstacleToAdd, setObstacleToAdd] = useState<{ type: ObstacleType; id: number } | null>(null);
  const [ballCount, setBallCount] = useState(0);

  const handleAddBalls = useCallback((count: number) => {
    setBallsToAdd({ count, id: Date.now() });
    setBallCount(prev => prev + count);
  }, []);

  const handleAddObstacle = useCallback((type: ObstacleType) => {
    setObstacleToAdd({ type, id: Date.now() });
  }, []);
  
  const handleClearBalls = useCallback(() => {
    setBallCount(0);
  }, []);

  return (
    <main className="h-screen w-screen bg-gray-800 text-white flex flex-col font-sans overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-gray-900/50 backdrop-blur-sm border-b border-gray-700 shadow-lg z-20">
            <h1 className="text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                物理遊樂場：落球交響曲
            </h1>
            <div className="text-lg">
                <span className="font-semibold text-gray-300">球體總數：</span>
                <span className="ml-2 font-mono text-cyan-400">{ballCount}</span>
            </div>
        </header>
        <div className="flex-grow grid grid-cols-[auto_1fr_350px] gap-4 p-4 h-full min-h-0">
            <BallSpawner onAddBalls={handleAddBalls} onAddObstacle={handleAddObstacle} />
            <div className="relative rounded-lg overflow-hidden bg-gradient-to-br from-gray-700 to-gray-900 shadow-inner min-h-0">
                 <PhysicsCanvas
                    worldSettings={worldSettings}
                    ballProperties={ballProperties}
                    groundType={groundType}
                    ballsToAdd={ballsToAdd}
                    obstacleToAdd={obstacleToAdd}
                    onClearBalls={handleClearBalls}
                 />
            </div>
            <ControlPanel
                worldSettings={worldSettings}
                setWorldSettings={setWorldSettings}
                ballProperties={ballProperties}
                setBallProperties={setBallProperties}
                groundType={groundType}
                setGroundType={setGroundType}
                onClearBalls={() => setBallsToAdd({ count: -1, id: Date.now() })} // Use -1 as clear signal
            />
        </div>
    </main>
  );
};

export default App;