import type { CardSide, LayerDefinition, LayerFieldDefinition, LayerGroupId } from './types';

const visible: LayerFieldDefinition = { id: 'visible', label: '显示图层', type: 'toggle', default: true };
const opacity: LayerFieldDefinition = { id: 'opacity', label: '透明度', type: 'percent', min: 0, max: 100, step: 1, default: 100, unit: '%' };
const intensity: LayerFieldDefinition = { id: 'intensity', label: '强度', type: 'percent', min: 0, max: 100, step: 1, default: 100, unit: '%' };
const x: LayerFieldDefinition = { id: 'x', label: '水平位置', type: 'number', min: -200, max: 200, step: 1, default: 0, unit: 'px' };
const y: LayerFieldDefinition = { id: 'y', label: '垂直位置', type: 'number', min: -200, max: 200, step: 1, default: 0, unit: 'px' };
const scale: LayerFieldDefinition = { id: 'scale', label: '缩放', type: 'number', min: 0.2, max: 4, step: 0.01, default: 1, unit: '×' };
const rotation: LayerFieldDefinition = { id: 'rotation', label: '旋转', type: 'number', min: -180, max: 180, step: 1, default: 0, unit: '°' };
const blur: LayerFieldDefinition = { id: 'blur', label: '模糊', type: 'number', min: 0, max: 20, step: 0.5, default: 0, unit: 'px' };

const basic = [visible, opacity];
const intense = [visible, intensity];
const framed = [visible, opacity, intensity];
const positioned = [visible, opacity, x, y, scale, rotation];

export const layerGroups: { id: LayerGroupId; label: string }[] = [
  { id: 'info', label: '信息' },
  { id: 'effects', label: '特效' },
  { id: 'content', label: '内容' },
  { id: 'frame', label: '框架' },
];

export const layerRegistry: LayerDefinition[] = [
  { id: 'front.badges', name: '左上徽章组', side: 'front', group: 'info', fields: basic },
  { id: 'front.info', name: '称号/名字/台词/星级', side: 'front', group: 'info', fields: basic },
  { id: 'front.glare', name: '玻璃高光', side: 'front', group: 'effects', fields: intense },
  { id: 'front.leaves', name: '飘落树叶', side: 'front', group: 'effects', fields: basic },
  { id: 'front.holoB', name: '镭射 B', side: 'front', group: 'effects', fields: basic },
  { id: 'front.holoA', name: '镭射 A', side: 'front', group: 'effects', fields: basic },
  { id: 'front.glow', name: '外发光', side: 'front', group: 'effects', fields: intense },
  { id: 'front.pet', name: '小动物', side: 'front', group: 'content', fields: positioned },
  { id: 'front.character', name: '角色立绘', side: 'front', group: 'content', fields: positioned },
  { id: 'front.graffiti', name: '涂鸦大字', side: 'front', group: 'content', fields: positioned },
  { id: 'front.bgImage', name: '背景图（立绘放大）', side: 'front', group: 'content', fields: [visible, opacity, x, y, scale, blur] },
  { id: 'front.bgDots', name: '深蓝网点', side: 'front', group: 'content', fields: basic },
  { id: 'front.innerFrameFront', name: '内框前景', side: 'front', group: 'frame', fields: basic },
  { id: 'front.bottomPanel', name: '底部弧形面板', side: 'front', group: 'frame', fields: basic },
  { id: 'front.innerFrame', name: '内框底', side: 'front', group: 'frame', fields: basic },
  { id: 'front.metalRim', name: '包边金属框', side: 'front', group: 'frame', fields: framed },
  { id: 'front.baseBorder', name: '底座边框', side: 'front', group: 'frame', fields: basic },
  { id: 'back.infoBar', name: '底部信息条', side: 'back', group: 'info', fields: basic },
  { id: 'back.quote', name: '卡背台词', side: 'back', group: 'info', fields: basic },
  { id: 'back.goldSheen', name: '金色流光', side: 'back', group: 'effects', fields: intense },
  { id: 'back.glare', name: '玻璃高光', side: 'back', group: 'effects', fields: intense },
  { id: 'back.logoGlow', name: 'Logo 柔光', side: 'back', group: 'effects', fields: intense },
  { id: 'back.glow', name: '外发光', side: 'back', group: 'effects', fields: intense },
  { id: 'back.avatar', name: '头像', side: 'back', group: 'content', fields: [visible, opacity, x, y, scale] },
  { id: 'back.logoSub', name: 'Logo 字标', side: 'back', group: 'content', fields: positioned },
  { id: 'back.logo', name: 'Logo 徽记', side: 'back', group: 'content', fields: positioned },
  { id: 'back.emblem', name: '金环 + 白圆', side: 'back', group: 'frame', fields: basic },
  { id: 'back.innerLine', name: '内细线 + 角徽', side: 'back', group: 'frame', fields: basic },
  { id: 'back.ornaments', name: '深蓝底 + 祥云 + 放射线 + 角饰', side: 'back', group: 'frame', fields: basic },
  { id: 'back.goldRim', name: '金色包边', side: 'back', group: 'frame', fields: framed },
  { id: 'back.baseRings', name: '底座双圈', side: 'back', group: 'frame', fields: basic },
];

export const layerRegistryById = Object.fromEntries(
  layerRegistry.map((layer) => [layer.id, layer]),
) as Record<LayerDefinition['id'], LayerDefinition>;

export const getLayersForSide = (side: CardSide) => layerRegistry.filter((layer) => layer.side === side);

export const textStyleRanges = {
  fontSize: { min: 8, max: 72, step: 1 },
  letterSpacing: { min: -2, max: 10, step: 0.5 },
  lineHeight: { min: 0.8, max: 2.4, step: 0.05 },
  fontWeight: [400, 500, 600, 700, 800],
  align: ['left', 'center', 'right'],
} as const;
