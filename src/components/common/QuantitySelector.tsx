import { FiMinus, FiPlus } from 'react-icons/fi';

interface QuantitySelectorProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  size?: 'sm' | 'md';
}

const QuantitySelector = ({ value, max, onChange, size = 'md' }: QuantitySelectorProps) => {
  const h = size === 'sm' ? 'h-9' : 'h-11';
  const btn = `flex ${h} w-9 items-center justify-center text-gray-600 hover:text-gray-900 disabled:cursor-not-allowed disabled:text-gray-300`;
  return (
    <div className="inline-flex items-center rounded-md border border-gray-300">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <FiMinus size={14} />
      </button>
      <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <FiPlus size={14} />
      </button>
    </div>
  );
};

export default QuantitySelector;
