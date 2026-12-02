import type { CSSProperties } from 'react';
import { getDefaultLayerOverride } from '../defaults';
import { layerRegistryById } from '../layerRegistry';
import type { LayerFieldId, LayerId, LayerOverride, LayerOverrides, TextStyle } from '../types';

type LayerCSSProperties = CSSProperties & Record<string, string | number | undefined>;

export const getLayerValues = (layerId: LayerId, overrides: LayerOverrides): Required<LayerOverride> => {
  const defaults = getDefaultLayerOverride(layerId);
  const override = overrides[layerId];
  return {
    visible: override?.visible ?? defaults.visible,
    opacity: override?.opacity ?? defaults.opacity,
    intensity: override?.intensity ?? defaults.intensity,
    x: override?.x ?? defaults.x,
    y: override?.y ?? defaults.y,
    scale: override?.scale ?? defaults.scale,
    rotation: override?.rotation ?? defaults.rotation,
    blur: override?.blur ?? defaults.blur,
  };
};

export const getLayerStyle = (layerId: LayerId, overrides: LayerOverrides): CSSProperties => {
  const values = getLayerValues(layerId, overrides);
  const fields = layerRegistryById[layerId].fields;
  const supports = (field: LayerFieldId) => fields.some((item) => item.id === field);
  const style: LayerCSSProperties = {};

  if (!values.visible) style.visibility = 'hidden';
  if (supports('opacity')) style.opacity = values.opacity;
  if (supports('intensity')) style['--layer-intensity'] = values.intensity;
  if (supports('x') || supports('y') || supports('scale') || supports('rotation')) {
    style.transform = `translate(${values.x}px, ${values.y}px) scale(${values.scale}) rotate(${values.rotation}deg)`;
  }
  if (supports('blur')) style.filter = `blur(${values.blur}px)`;

  return style;
};

export const getTextStyle = (style: TextStyle): CSSProperties => ({
  fontSize: style.fontSize,
  color: style.color,
  fontWeight: style.fontWeight,
  letterSpacing: style.letterSpacing,
  lineHeight: style.lineHeight,
  textAlign: style.align,
});
