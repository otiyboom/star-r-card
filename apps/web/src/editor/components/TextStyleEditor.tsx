import React from 'react';
import { textStyleRanges } from '../layerRegistry';
import type { TextStyle } from '../types';
import { ColorField, Field, NumberSlider, SegmentedControl, type SegmentedOption } from './controls';

type FontWeightValue = `${TextStyle['fontWeight']}`;
type AlignValue = TextStyle['align'];

const WEIGHT_OPTIONS: SegmentedOption<FontWeightValue>[] = textStyleRanges.fontWeight.map(
  (weight) => ({ value: String(weight) as FontWeightValue, label: String(weight) }),
);
const ALIGN_OPTIONS: SegmentedOption<AlignValue>[] = [
  { value: 'left', label: '左' },
  { value: 'center', label: '中' },
  { value: 'right', label: '右' },
];

interface TextStyleEditorProps {
  style: TextStyle;
  onChange: (patch: Partial<TextStyle>) => void;
  onCommit?: () => void;
  onGestureStart?: () => void;
}

export const TextStyleEditor: React.FC<TextStyleEditorProps> = ({
  style,
  onChange,
  onCommit,
  onGestureStart,
}) => {
  const gestureProps = { onCommit, onGestureStart };
  return (
    <div className="text-style-editor">
      <NumberSlider
        label="字号"
        value={style.fontSize}
        min={textStyleRanges.fontSize.min}
        max={textStyleRanges.fontSize.max}
        step={textStyleRanges.fontSize.step}
        unit="px"
        onChange={(fontSize) => onChange({ fontSize })}
        {...gestureProps}
      />
      <ColorField label="字色" value={style.color} onChange={(color) => onChange({ color })} />
      <Field label="字重">
        <SegmentedControl
          label="字重"
          compact
          value={String(style.fontWeight) as FontWeightValue}
          options={WEIGHT_OPTIONS}
          onChange={(fontWeight) => onChange({ fontWeight: Number(fontWeight) as TextStyle['fontWeight'] })}
        />
      </Field>
      <NumberSlider
        label="字距"
        value={style.letterSpacing}
        min={textStyleRanges.letterSpacing.min}
        max={textStyleRanges.letterSpacing.max}
        step={textStyleRanges.letterSpacing.step}
        unit="px"
        onChange={(letterSpacing) => onChange({ letterSpacing })}
        {...gestureProps}
      />
      <NumberSlider
        label="行高"
        value={style.lineHeight}
        min={textStyleRanges.lineHeight.min}
        max={textStyleRanges.lineHeight.max}
        step={textStyleRanges.lineHeight.step}
        onChange={(lineHeight) => onChange({ lineHeight })}
        {...gestureProps}
      />
      <Field label="对齐">
        <SegmentedControl
          label="对齐"
          value={style.align}
          options={ALIGN_OPTIONS}
          onChange={(align) => onChange({ align })}
        />
      </Field>
    </div>
  );
};
