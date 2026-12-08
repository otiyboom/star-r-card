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

export const elementOptions: { id: ElementType; label: string; color: string; icon: string }[] = [
  // 暂无专属图标的元素暂共用岩元素占位图
  { id: 'anemo', label: '风', color: '#2f6f68', icon: '/assets/genshin/geo-element.png' },
  { id: 'geo', label: '岩', color: '#1f2a44', icon: '/assets/genshin/geo-element.png' },
  { id: 'electro', label: '雷', color: '#574272', icon: '/assets/genshin/geo-element.png' },
  { id: 'dendro', label: '草', color: '#365c3b', icon: '/assets/genshin/geo-element.png' },
  { id: 'hydro', label: '水', color: '#274f70', icon: '/assets/genshin/geo-element.png' },
  { id: 'pyro', label: '火', color: '#713b32', icon: '/assets/genshin/pyro-element.png' },
  { id: 'cryo', label: '冰', color: '#416475', icon: '/assets/genshin/geo-element.png' },
];

export const getDefaultLayerOverride = (layerId: LayerId): Required<LayerOverride> => ({
  ...DEFAULT_LAYER_VALUES,
  visible: layerId !== 'front.pet',
});

export const createDefaultOverrides = (card?: CardData): LayerOverrides => {
  const overrides = Object.fromEntries(
    layerRegistry.map((layer) => [layer.id, getDefaultLayerOverride(layer.id)]),
  ) as Record<LayerId, LayerOverride>;
  // 用角色自身配置的默认显示位置初始化立绘图层
  if (card?.characterLayout) {
    overrides['front.character'] = { ...overrides['front.character'], ...card.characterLayout };
  }
  return overrides;
};

export const createDefaultCard = (): CardData => ({
  // 阿贝多
  // prefix: '白垩之子',
  // name: '阿贝多',
  // quote: '想要探索世界的本源？那我们就是同路人了。',
  // stars: 5,
  // badgesElement: 'geo',
  // characterImage: '/assets/genshin/albedo.png',
  // characterLayout: { x: -9, y: 0, scale: 1 },// 角色立绘默认显示位置（按角色单独调整）
  // backLogoImage: '/assets/genshin/mondstadt-crest.png',
  // backLogoSubImage: '/assets/genshin/genshin-logo-en.png',
  // backAvatarImage: '/assets/genshin/albedo-avatar.webp',
  // 可莉
  prefix: '逃跑的太阳',
  name: '可莉',
  quote: '可莉还想出去玩！带我出去玩！',
  stars: 5,
  badgesElement: 'pyro',
  characterImage: '/assets/genshin/klee.png',
  characterLayout: {
    x: -90, y: 0, scale: 1,
    badge: { x: -68, y: 110, scale: 1.12, rotation: -3 }, // 徽章用
  },
  backLogoImage: '/assets/genshin/mondstadt-crest.png',
  backLogoSubImage: '/assets/genshin/genshin-logo-en.png',
  backAvatarImage: '/assets/genshin/klee-avatar.webp',
  // 其他配置
  starsAlign: 'center',
  subject: 'anime',
  badgesLogoBg: '#1f2a44',
  graffiti: { kind: 'text', text: 'Genshin Impact' },
  textStyles: Object.fromEntries(
    Object.entries(defaultTextStyles).map(([slot, style]) => [slot, { ...style }]),
  ) as Record<TextSlot, TextStyle>,
});

export const createDefaultEditorDoc = (): EditorDoc => {
  const card = createDefaultCard();
  return {
    projectName: '阿贝多',
    card,
    overrides: createDefaultOverrides(card),
  };
};

export const defaultEditorDoc = createDefaultEditorDoc();
