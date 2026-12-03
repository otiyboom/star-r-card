import { layerRegistry } from './layerRegistry';
import type {
  CardData,
  EditorDoc,
  ElementType,
  LayerId,
  LayerOverride,
  LayerOverrides,
  TextSlot,
  TextStyle,
} from './types';

export const DEFAULT_LAYER_VALUES: Required<LayerOverride> = {
  visible: true,
  opacity: 1,
  intensity: 1,
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  blur: 0,
};

export const defaultTextStyles: Record<TextSlot, TextStyle> = {
  prefix: { fontSize: 13, color: '#ffde8a', fontWeight: 600, letterSpacing: 1, lineHeight: 1.2, align: 'center' },
  name: { fontSize: 28, color: '#ffffff', fontWeight: 700, letterSpacing: 2, lineHeight: 1.1, align: 'center' },
  quote: { fontSize: 11, color: '#b8c4d9', fontWeight: 400, letterSpacing: 0.2, lineHeight: 1.5, align: 'center' },
  graffiti: { fontSize: 32, color: '#f5e4b2', fontWeight: 700, letterSpacing: 2, lineHeight: 1.1, align: 'center' },
  backQuote: { fontSize: 12, color: '#d4deed', fontWeight: 400, letterSpacing: 0.2, lineHeight: 1.5, align: 'left' },
};

export const elementOptions: { id: ElementType; label: string; color: string }[] = [
  { id: 'anemo', label: '风', color: '#2f6f68' },
  { id: 'geo', label: '岩', color: '#1f2a44' },
  { id: 'electro', label: '雷', color: '#574272' },
  { id: 'dendro', label: '草', color: '#365c3b' },
  { id: 'hydro', label: '水', color: '#274f70' },
  { id: 'pyro', label: '火', color: '#713b32' },
  { id: 'cryo', label: '冰', color: '#416475' },
];

export const getDefaultLayerOverride = (layerId: LayerId): Required<LayerOverride> => ({
  ...DEFAULT_LAYER_VALUES,
  visible: layerId !== 'front.pet',
});

export const createDefaultOverrides = (): LayerOverrides => Object.fromEntries(
  layerRegistry.map((layer) => [layer.id, getDefaultLayerOverride(layer.id)]),
) as Record<LayerId, LayerOverride>;

export const createDefaultCard = (): CardData => ({
  prefix: '白垩之子',
  name: '阿贝多',
  quote: '想要探索世界的本源？那我们就是同路人了。',
  stars: 5,
  starsAlign: 'center',
  subject: 'anime',
  badgesElement: 'geo',
  badgesLogoBg: '#1f2a44',
  graffiti: { kind: 'text', text: 'Genshin Impact' },
  characterImage: '/assets/genshin/albedo.png',
  backLogoImage: '/assets/genshin/mondstadt-crest.png',
  backLogoSubImage: '/assets/genshin/genshin-logo-en.png',
  backAvatarImage: '/assets/genshin/albedo-avatar.webp',
  textStyles: Object.fromEntries(
    Object.entries(defaultTextStyles).map(([slot, style]) => [slot, { ...style }]),
  ) as Record<TextSlot, TextStyle>,
});

export const createDefaultEditorDoc = (): EditorDoc => ({
  projectName: '阿贝多',
  card: createDefaultCard(),
  overrides: createDefaultOverrides(),
});

export const defaultEditorDoc = createDefaultEditorDoc();
