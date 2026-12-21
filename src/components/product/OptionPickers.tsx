import type { ProductColor, Size } from '@/types';
import { SIZES } from '@/types';

interface SizePickerProps {
  available: Size[];
  value: Size | null;
  onChange: (size: Size) => void;
}

/** Shows all sizes; those not offered for the product are disabled. */
export const SizePicker = ({ available, value, onChange }: SizePickerProps) => (
  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
    {SIZES.map((size) => {
      const enabled = available.includes(size);
      const active = value === size;
      return (
        <button
          key={size}
          type="button"
          role="radio"
          aria-checked={active}
          disabled={!enabled}
          onClick={() => onChange(size)}
          className={`h-11 min-w-12 rounded-md border px-3 text-sm font-medium transition-colors ${
            active
              ? 'border-gray-900 bg-gray-900 text-white'
              : enabled
                ? 'border-gray-300 text-gray-900 hover:border-gray-900'
                : 'cursor-not-allowed border-gray-200 text-gray-300 line-through'
          }`}
        >
          {size}
        </button>
      );
    })}
  </div>
);

interface ColorPickerProps {
  colors: ProductColor[];
  value: ProductColor | null;
  onChange: (color: ProductColor) => void;
}

export const ColorPicker = ({ colors, value, onChange }: ColorPickerProps) => (
  <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Colour">
    {colors.map((color) => {
      const active = value?.name === color.name;
      return (
        <button
          key={color.name}
          type="button"
          role="radio"
          aria-checked={active}
          aria-label={color.name}
          title={color.name}
          onClick={() => onChange(color)}
          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${active ? 'border-gray-900' : 'border-transparent'}`}
        >
          <span className="h-7 w-7 rounded-full border border-gray-300" style={{ backgroundColor: color.hex }} />
        </button>
      );
    })}
  </div>
);
