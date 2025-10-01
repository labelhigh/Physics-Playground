
import React from 'react';

interface SliderProps {
  label: string;
  min: string;
  max: string;
  step: string;
  value: number;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  unit?: string;
}

const Slider: React.FC<SliderProps> = ({ label, min, max, step, value, onChange, unit }) => {
  return (
    <div>
      <label className="flex justify-between items-center text-sm font-medium text-gray-300 mb-1">
        <span>{label}</span>
        <span className="font-mono text-cyan-300">{value.toFixed(label === 'Air Resistance' ? 3 : 2)}{unit}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
      />
    </div>
  );
};

export default Slider;
