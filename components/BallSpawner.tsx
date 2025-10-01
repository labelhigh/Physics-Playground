import React from 'react';
import { ObstacleType } from '../types';
import { TableIcon, ChairIcon, CarIcon, BirdIcon, DogIcon, BombIcon } from './Icon';

interface BallSpawnerProps {
  onAddBalls: (count: number) => void;
  onAddObstacle: (type: ObstacleType) => void;
}

const ballSpawnCounts = [1, 10, 100, 1000];

const obstacleTypes: { id: ObstacleType; name: string; icon: React.FC<{className?: string;}>; }[] = [
    { id: 'table', name: '桌子', icon: TableIcon },
    { id: 'chair', name: '椅子', icon: ChairIcon },
    { id: 'car', name: '汽車', icon: CarIcon },
    { id: 'bird', name: '小鳥', icon: BirdIcon },
    { id: 'dog', name: '小狗', icon: DogIcon },
    { id: 'bomb', name: '炸彈', icon: BombIcon },
];

const BallSpawner: React.FC<BallSpawnerProps> = ({ onAddBalls, onAddObstacle }) => {
  return (
    <div className="flex flex-col items-center justify-start space-y-4 bg-gray-900/50 p-4 rounded-lg shadow-lg">
      <div>
        <h3 className="text-lg font-semibold text-gray-300 mb-2 text-center">生成球體</h3>
        <div className="flex flex-col items-center space-y-3">
            {ballSpawnCounts.map((count) => (
                <button
                key={count}
                onClick={() => onAddBalls(count)}
                className="w-24 h-12 flex items-center justify-center bg-gray-700 text-cyan-300 font-mono rounded-md shadow-md hover:bg-cyan-500 hover:text-gray-900 active:bg-cyan-600 transform transition-all duration-150 ease-in-out hover:scale-105 active:scale-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-opacity-75"
                >
                {count}
                </button>
            ))}
        </div>
      </div>

      <div className="w-full border-t border-gray-700"></div>
      
      <div>
        <h3 className="text-lg font-semibold text-gray-300 mb-3 text-center">生成障礙物</h3>
        <div className="grid grid-cols-2 gap-3">
          {obstacleTypes.map(({ id, name, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onAddObstacle(id)}
              title={name}
              aria-label={`Spawn ${name}`}
              className="w-16 h-16 flex items-center justify-center bg-gray-700 text-pink-300 rounded-md shadow-md hover:bg-pink-500 hover:text-gray-900 active:bg-pink-600 transform transition-all duration-150 ease-in-out hover:scale-105 active:scale-100 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-opacity-75"
            >
              <Icon className="w-8 h-8"/>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BallSpawner;