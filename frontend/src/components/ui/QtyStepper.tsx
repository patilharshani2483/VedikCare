import { Icon } from './Icon';
import './ui.css';

export function QtyStepper({ value, onChange, min = 1, max = 10, label = 'Quantity (boxes)', size = 'md' }: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label?: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div className={`qty qty--${size}`} role="group" aria-label={label}>
      <button type="button" className="qty__btn" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Decrease quantity">
        <Icon name="minus" />
      </button>
      <output className="qty__val tabular" aria-live="polite" aria-label={`${value} ${value === 1 ? 'box' : 'boxes'}`}>{value}</output>
      <button type="button" className="qty__btn" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase quantity">
        <Icon name="plus" />
      </button>
    </div>
  );
}
