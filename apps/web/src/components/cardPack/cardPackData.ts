export type CardRarity = 'common' | 'rare' | 'ultra';

export interface ArtBox {
  left: number;
  top: number;
  width: number;
}

export interface ArtEye extends ArtBox {
  pupil: string;
}

export interface ArtRig {
  body: string;
  eyes: ArtEye[];
  mouth: ArtBox & { src: string };
  joy?: ArtBox & { src: string };
}

export interface CardPackEntry {
  name: string;
  type: string;
  no: string;
  rarity: CardRarity;
  label: string;
  mark: string;
  art: string;
}

/** 角色拆件素材（提取自参考页 Card pack.html 的内嵌图片） */
export const CARD_ART: Record<string, ArtRig> = {
  blip: {
    body: '/assets/card-pack/blip-body.webp',
    eyes: [
      { left: 31.04, top: 45.33, width: 14.69, pupil: '/assets/card-pack/blip-eye-0.webp' },
      { left: 54.51, top: 45.37, width: 14.53, pupil: '/assets/card-pack/blip-eye-1.webp' },
    ],
    mouth: { left: 44.09, top: 59.84, width: 11.88, src: '/assets/card-pack/blip-mouth.webp' },
    joy: { left: 30.3, top: 47.79, width: 39.69, src: '/assets/card-pack/blip-joy.webp' },
  },
  cubit: {
    body: '/assets/card-pack/cubit-body.webp',
    eyes: [
      { left: 23.51, top: 50.76, width: 14.22, pupil: '/assets/card-pack/cubit-eye-0.webp' },
      { left: 41.79, top: 50.5, width: 14.53, pupil: '/assets/card-pack/cubit-eye-1.webp' },
    ],
    mouth: { left: 34.63, top: 62.61, width: 10.62, src: '/assets/card-pack/cubit-mouth.webp' },
    joy: { left: 23.27, top: 50.52, width: 32.81, src: '/assets/card-pack/cubit-joy.webp' },
  },
  facet: {
    body: '/assets/card-pack/facet-body.webp',
    eyes: [
      { left: 33.46, top: 43.58, width: 12.5, pupil: '/assets/card-pack/facet-eye-0.webp' },
      { left: 53.42, top: 43.68, width: 12.66, pupil: '/assets/card-pack/facet-eye-1.webp' },
    ],
    mouth: { left: 44.49, top: 55.4, width: 10.31, src: '/assets/card-pack/facet-mouth.webp' },
    joy: { left: 30.89, top: 41.76, width: 37.81, src: '/assets/card-pack/facet-joy.webp' },
  },
  ringo: {
    body: '/assets/card-pack/ringo-body.webp',
    eyes: [
      { left: 37.24, top: 39.06, width: 10.78, pupil: '/assets/card-pack/ringo-eye-0.webp' },
      { left: 51.95, top: 35.27, width: 13.12, pupil: '/assets/card-pack/ringo-eye-1.webp' },
    ],
    mouth: { left: 47.37, top: 47.12, width: 8.75, src: '/assets/card-pack/ringo-mouth.webp' },
    joy: { left: 36.56, top: 36.92, width: 27.66, src: '/assets/card-pack/ringo-joy.webp' },
  },
  nova: {
    body: '/assets/card-pack/nova-body.webp',
    eyes: [
      { left: 34.22, top: 42.47, width: 12.66, pupil: '/assets/card-pack/nova-eye-0.webp' },
      { left: 53.3, top: 44.49, width: 12.66, pupil: '/assets/card-pack/nova-eye-1.webp' },
    ],
    mouth: { left: 44.06, top: 55.48, width: 10.31, src: '/assets/card-pack/nova-mouth.webp' },
    joy: { left: 32.89, top: 41.43, width: 34.69, src: '/assets/card-pack/nova-joy.webp' },
  },
};

/** 5 张卡按稀有度从低到高排列，覆盖 common / rare / ultra 三档 */
export const CARD_PACK: CardPackEntry[] = [
  { name: 'Blip', type: 'Spark', no: '014', rarity: 'common', label: 'Common', mark: '●', art: 'blip' },
  { name: 'Cubit', type: 'Block', no: '027', rarity: 'common', label: 'Common', mark: '●', art: 'cubit' },
  { name: 'Facet', type: 'Prism', no: '063', rarity: 'rare', label: 'Rare', mark: '◆', art: 'facet' },
  { name: 'Ringo', type: 'Orbit', no: '088', rarity: 'rare', label: 'Holo rare', mark: '◆◆', art: 'ringo' },
  { name: 'Nova', type: 'Star', no: '120', rarity: 'ultra', label: 'Ultra rare', mark: '★', art: 'nova' },
];
