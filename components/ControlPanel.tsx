
import React from 'react';
import { WorldSettings, BallProperties, GroundType } from '../types';
import Slider from './Slider';
import { GlobeIcon, BallIcon, LandscapeIcon } from './Icon';

interface ControlPanelProps {
  worldSettings: WorldSettings;
  setWorldSettings: React.Dispatch<React.SetStateAction<WorldSettings>>;
  ballProperties: BallProperties;
  setBallProperties: React.Dispatch<React.SetStateAction<BallProperties>>;
  groundType: GroundType;
  setGroundType: React.Dispatch<React.SetStateAction<GroundType>>;
  onClearBalls: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  worldSettings,
  setWorldSettings,
  ballProperties,
  setBallProperties,
  groundType,
  setGroundType,
  onClearBalls,
}) => {
  const gravityPresets = [
    { name: '月球', value: 0.16 },
    { name: '地球', value: 1 },
    { name: '木星', value: 2.5 },
  ];
  
  const ballPresets = {
    default: { friction: 0.1, bounciness: 0.7, mass: 5 },
    bowling: { friction: 0.05, bounciness: 0.2, mass: 50 },
    glass: { friction: 0.01, bounciness: 0.9, mass: 2 },
    tennis: { friction: 0.3, bounciness: 0.85, mass: 1 },
  };
  
  const appearancePresets: { id: BallProperties['appearance']; name: string }[] = [
    { id: 'default', name: '預設' },
    { id: 'bowling', name: '保齡球' },
    { id: 'glass', name: '玻璃珠' },
    { id: 'tennis', name: '網球' },
  ];

  const groundTypeTranslations: Record<GroundType, string> = {
    [GroundType.Flat]: '平坦表面',
    [GroundType.Funnel]: '漏斗',
    [GroundType.Trampoline]: '彈跳床',
    [GroundType.Seesaw]: '蹺蹺板',
  };

  const handleBallAppearanceChange = (newAppearance: BallProperties['appearance']) => {
    const preset = ballPresets[newAppearance];
    setBallProperties({
        ...ballProperties,
        appearance: newAppearance,
        ...preset,
    });
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm p-4 rounded-lg shadow-lg flex flex-col space-y-6 overflow-y-auto">
      <div className="space-y-4">
        <h3 className="flex items-center text-xl font-semibold border-b-2 border-gray-700 pb-2 text-purple-400">
          <GlobeIcon className="w-6 h-6 mr-2"/>
          世界設定
        </h3>
        <Slider
          label="重力"
          min="0"
          max="3"
          step="0.05"
          value={worldSettings.gravity}
          onChange={(e) => setWorldSettings({ ...worldSettings, gravity: parseFloat(e.target.value) })}
          unit="g"
        />
        <div className="flex space-x-2">
            {gravityPresets.map(p => (
                <button key={p.name} onClick={() => setWorldSettings({ ...worldSettings, gravity: p.value })} className="flex-1 text-sm py-1 bg-gray-700 rounded hover:bg-purple-500 transition-colors">{p.name}</button>
            ))}
        </div>
        <Slider
          label="空氣阻力"
          min="0"
          max="0.1"
          step="0.001"
          value={worldSettings.airResistance}
          onChange={(e) => setWorldSettings({ ...worldSettings, airResistance: parseFloat(e.target.value) })}
        />
        <Slider
          label="時間流速"
          min="0.1"
          max="2"
          step="0.1"
          value={worldSettings.timeScale}
          onChange={(e) => setWorldSettings({ ...worldSettings, timeScale: parseFloat(e.target.value) })}
          unit="x"
        />
      </div>

      <div className="space-y-4">
        <h3 className="flex items-center text-xl font-semibold border-b-2 border-gray-700 pb-2 text-cyan-400">
          <BallIcon className="w-6 h-6 mr-2" />
          球體屬性
        </h3>
         <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">外觀預設</label>
            <div className="grid grid-cols-2 gap-2">
              {appearancePresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleBallAppearanceChange(preset.id)}
                  className={`p-2 rounded-md text-sm transition-colors duration-150 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-opacity-75 ${
                    ballProperties.appearance === preset.id
                      ? 'bg-cyan-500 text-white shadow-lg'
                      : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
        </div>
        <Slider
          label="摩擦力"
          min="0"
          max="1"
          step="0.01"
          value={ballProperties.friction}
          onChange={(e) => setBallProperties({ ...ballProperties, friction: parseFloat(e.target.value) })}
        />
        <Slider
          label="彈性"
          min="0"
          max="1.5"
          step="0.01"
          value={ballProperties.bounciness}
          onChange={(e) => setBallProperties({ ...ballProperties, bounciness: parseFloat(e.target.value) })}
        />
        <Slider
          label="質量"
          min="1"
          max="100"
          step="1"
          value={ballProperties.mass}
          onChange={(e) => setBallProperties({ ...ballProperties, mass: parseFloat(e.target.value) })}
        />
      </div>

      <div className="space-y-4">
        <h3 className="flex items-center text-xl font-semibold border-b-2 border-gray-700 pb-2 text-pink-400">
          <LandscapeIcon className="w-6 h-6 mr-2" />
          地面與障礙物
        </h3>
        <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">地面類型</label>
            <select value={groundType} onChange={e => setGroundType(e.target.value as GroundType)} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-pink-500 focus:border-pink-500">
                {Object.values(GroundType).map(type => (
                    <option key={type} value={type}>{groundTypeTranslations[type]}</option>
                ))}
            </select>
        </div>
      </div>
      
      <div className="pt-4 mt-auto">
        <button
            onClick={onClearBalls}
            className="w-full py-2 bg-red-600 text-white font-bold rounded-md hover:bg-red-700 active:bg-red-800 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-75"
        >
            清除所有物體
        </button>
      </div>
    </div>
  );
};

export default ControlPanel;