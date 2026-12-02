import React, { useState } from 'react';
import * as Collapsible from '@radix-ui/react-collapsible';
import * as Slider from '@radix-ui/react-slider';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { ChevronDown } from 'lucide-react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  compact?: boolean;
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  compact = false,
}: SegmentedControlProps<T>) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      aria-label={label}
      className={`insp-segmented ${compact ? 'insp-segmented--compact' : ''}`}
      onValueChange={(next) => {
        if (next) onChange(next as T);
      }}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          title={option.disabled ? 'v1 暂不支持' : undefined}
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

export const Field: React.FC<{
  label: string;
  value?: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, value, hint, children }) => (
  <div className="insp-field">
    <div className="insp-field__head">
      <span>{label}</span>
      {value !== undefined && <span className="insp-field__value">{value}</span>}
    </div>
    {children}
    {hint && <p className="insp-field__hint">{hint}</p>}
  </div>
);

export const ToggleField: React.FC<{
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <div className="insp-toggle-row">
    <span>{label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`insp-switch ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <i />
    </button>
  </div>
);

const formatNumber = (value: number, step: number) => (
  Number.isInteger(step) ? String(Math.round(value)) : String(Number(value.toFixed(2)))
);

interface NumberSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
  onCommit?: () => void;
  onGestureStart?: () => void;
}

export const NumberSlider: React.FC<NumberSliderProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  onChange,
  onCommit,
  onGestureStart,
}) => {
  const [draft, setDraft] = useState(formatNumber(value, step));
  const [syncedValue, setSyncedValue] = useState(value);
  if (syncedValue !== value) {
    setSyncedValue(value);
    setDraft(formatNumber(value, step));
  }

  const commitDraft = () => {
    const next = Number(draft);
    if (draft.trim() !== '' && Number.isFinite(next)) {
      onChange(Math.min(max, Math.max(min, next)));
    } else {
      setDraft(formatNumber(value, step));
    }
  };

  return (
    <Field label={label} value={`${formatNumber(value, step)}${unit}`}>
      <div className="insp-slider-row">
        <div className="insp-slider-wrap" onPointerDown={() => onGestureStart?.()}>
          <Slider.Root
            className="insp-slider"
            min={min}
            max={max}
            step={step}
            value={[value]}
            onValueChange={([next]) => onChange(next)}
            onValueCommit={() => onCommit?.()}
          >
            <Slider.Track className="insp-slider__track">
              <Slider.Range className="insp-slider__range" />
            </Slider.Track>
            <Slider.Thumb className="insp-slider__thumb" aria-label={label} />
          </Slider.Root>
        </div>
        <input
          className="insp-number"
          inputMode="decimal"
          aria-label={`${label}数值`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitDraft}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commitDraft();
              event.currentTarget.blur();
            }
          }}
        />
      </div>
    </Field>
  );
};

const HEX_PATTERN = /^#?([0-9a-fA-F]{6})$/;

const normalizeHex = (raw: string): string | null => {
  const match = HEX_PATTERN.exec(raw.trim());
  return match ? `#${match[1].toUpperCase()}` : null;
};

export const ColorField: React.FC<{
  label: string;
  value: string;
  onChange: (hex: string) => void;
}> = ({ label, value, onChange }) => {
  const safeValue = normalizeHex(value) ?? '#000000';
  const [draft, setDraft] = useState(safeValue);
  const [syncedValue, setSyncedValue] = useState(safeValue);
  if (syncedValue !== safeValue) {
    setSyncedValue(safeValue);
    setDraft(safeValue);
  }

  return (
    <Field label={label} value={safeValue}>
      <div className="insp-color-row">
        <label className="insp-swatch">
          <input
            type="color"
            aria-label={label}
            value={safeValue}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
          />
        </label>
        <input
          className="insp-text"
          value={draft}
          spellCheck={false}
          aria-label={`${label}十六进制`}
          onChange={(event) => {
            setDraft(event.target.value);
            const hex = normalizeHex(event.target.value);
            if (hex) onChange(hex);
          }}
          onBlur={() => setDraft(safeValue)}
        />
      </div>
    </Field>
  );
};

export const TextField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
}> = ({ label, value, onChange, multiline = false, placeholder }) => (
  <Field label={label}>
    {multiline ? (
      <textarea
        className="insp-text insp-textarea"
        rows={3}
        value={value}
        placeholder={placeholder}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
      />
    ) : (
      <input
        className="insp-text"
        type="text"
        value={value}
        placeholder={placeholder}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
      />
    )}
  </Field>
);

export const CollapsibleSection: React.FC<{
  title: string;
  meta?: string;
  defaultOpen?: boolean;
  className?: string;
  children: React.ReactNode;
}> = ({ title, meta, defaultOpen = true, className = '', children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible.Root
      open={open}
      onOpenChange={setOpen}
      className={`collapsible ${className}`}
    >
      <Collapsible.Trigger className="collapsible__trigger">
        <span className={`collapsible__chevron ${open ? 'is-open' : ''}`}>
          <ChevronDown size={14} />
        </span>
        <span className="collapsible__title">{title}</span>
        {meta && <span className="collapsible__meta">{meta}</span>}
      </Collapsible.Trigger>
      <Collapsible.Content className="collapsible__content">{children}</Collapsible.Content>
    </Collapsible.Root>
  );
};

export const ControlStyles: React.FC = () => (
  <style>{`
    .insp-field { display: flex; flex-direction: column; gap: 8px; }
    .insp-field__head { display: flex; align-items: center; justify-content: space-between; color: #a3a4ac; font-size: 11px; }
    .insp-field__value { color: #d9c08a; font-size: 11px; font-variant-numeric: tabular-nums; }
    .insp-field__hint { color: #5f6068; font-size: 10px; line-height: 1.5; }
    .insp-text {
      width: 100%;
      padding: 8px 10px;
      border: 1px solid #303138;
      border-radius: 7px;
      outline: none;
      color: #e6e6ea;
      background: #101114;
      font-family: var(--font-sans);
      font-size: 12px;
      line-height: 1.5;
      transition: border-color 150ms ease;
    }
    .insp-text:focus { border-color: #9b814d; }
    .insp-textarea { resize: vertical; min-height: 68px; }
    .insp-segmented {
      display: flex;
      width: 100%;
      padding: 3px;
      gap: 2px;
      border: 1px solid #303138;
      border-radius: 8px;
      background: #0f1013;
    }
    .insp-segmented > button {
      flex: 1;
      min-width: 0;
      padding: 6px 4px;
      border-radius: 5px;
      color: #8a8b94;
      font-size: 11px;
      line-height: 1.2;
      white-space: nowrap;
      cursor: pointer;
    }
    .insp-segmented > button[data-state='on'] {
      color: #f3e4bd;
      background: #2a2927;
      box-shadow: inset 0 0 0 1px rgba(214,175,105,0.18);
    }
    .insp-segmented > button:disabled { color: #46474e; cursor: not-allowed; }
    .insp-segmented--compact > button { padding: 5px 2px; font-size: 10px; }
    .insp-toggle-row { display: flex; align-items: center; justify-content: space-between; color: #a3a4ac; font-size: 11px; }
    .insp-switch {
      position: relative;
      width: 34px;
      height: 18px;
      border-radius: 999px;
      background: #34353c;
      transition: background 160ms ease;
    }
    .insp-switch i { position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #8c8d95; transition: transform 160ms ease, background 160ms ease; }
    .insp-switch.is-on { background: #6f5a2f; }
    .insp-switch.is-on i { transform: translateX(16px); background: #f3e4bd; }
    .insp-slider-row { display: flex; align-items: center; gap: 10px; }
    .insp-slider-wrap { flex: 1; }
    .insp-slider {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      height: 20px;
      touch-action: none;
      user-select: none;
    }
    .insp-slider__track { position: relative; flex: 1; height: 4px; border-radius: 999px; background: #303138; }
    .insp-slider__range { position: absolute; height: 100%; background: #b08f4f; border-radius: 999px; }
    .insp-slider__thumb {
      display: block;
      width: 14px;
      height: 14px;
      border: 2px solid #d6af69;
      border-radius: 50%;
      background: #17181c;
      box-shadow: 0 0 0 3px rgba(214,175,105,0.12);
      cursor: grab;
    }
    .insp-slider__thumb:focus-visible { outline: 2px solid #d6af69; outline-offset: 3px; }
    .insp-number {
      width: 56px;
      padding: 4px 6px;
      border: 1px solid #303138;
      border-radius: 6px;
      outline: none;
      color: #e6e6ea;
      background: #101114;
      font-family: inherit;
      font-size: 11px;
      text-align: right;
      font-variant-numeric: tabular-nums;
    }
    .insp-number:focus { border-color: #9b814d; }
    .insp-color-row { display: flex; align-items: center; gap: 8px; }
    .insp-swatch {
      flex: 0 0 30px;
      height: 30px;
      overflow: hidden;
      border: 1px solid #3a3b43;
      border-radius: 7px;
      cursor: pointer;
    }
    .insp-swatch input { width: 200%; height: 200%; margin: -50%; padding: 0; border: 0; cursor: pointer; }
    .collapsible { border-bottom: 1px solid #27282e; }
    .collapsible__trigger {
      display: flex;
      align-items: center;
      width: 100%;
      gap: 6px;
      padding: 0 8px;
      color: #b9bac1;
      font-size: 11px;
      font-weight: 500;
      text-align: left;
    }
    .collapsible__chevron { display: inline-flex; color: #6d6e76; transition: transform 160ms ease; }
    .collapsible__chevron.is-open { transform: rotate(0deg); }
    .collapsible__chevron:not(.is-open) { transform: rotate(-90deg); }
    .collapsible__title { flex: 1; }
    .collapsible__meta { color: #5f6068; font-size: 10px; font-variant-numeric: tabular-nums; }
    .collapsible__content { padding: 6px 0; }
  `}</style>
);
