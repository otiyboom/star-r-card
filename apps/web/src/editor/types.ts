export type CardSide = 'front' | 'back';
export type StarLevel = 1 | 2 | 3 | 4 | 5;
export type StarsAlign = 'left' | 'center' | 'right';
export type SubjectType = 'anime' | 'real';
export type ElementType = 'anemo' | 'geo' | 'electro' | 'dendro' | 'hydro' | 'pyro' | 'cryo';
export type ZoomLevel = 50 | 75 | 100 | 125 | 150;

export type Graffiti =
  | { kind: 'image'; src: string }
  | { kind: 'text'; text: string };

export type TextSlot = 'prefix' | 'name' | 'quote' | 'graffiti' | 'backQuote';

export interface TextStyle {
  fontSize: number;
  color: string;
  fontWeight: 400 | 500 | 600 | 700 | 800;
  letterSpacing: number;
  lineHeight: number;
  align: 'left' | 'center' | 'right';
}

export interface CardData {
  prefix: string;
  name: string;
  quote: string;
  stars: StarLevel;
  starsAlign: StarsAlign;
  subject: SubjectType;
  badgesElement: ElementType;
  badgesLogoBg: string;
  graffiti: Graffiti;
  characterImage: string;
  /** 角色立绘的默认显示位置（x/y 偏移、scale 缩放、rotation 旋转），用于初始化 front.character 图层 */
  characterLayout?: Pick<LayerOverride, 'x' | 'y' | 'scale' | 'rotation'> & {
    /** 马口铁徽章形态下的独立布局；未配置时使用徽章默认值，不复用卡面布局 */
    badge?: Pick<LayerOverride, 'x' | 'y' | 'scale' | 'rotation'>;
  };
  petImage?: string;
  backLogoImage: string;
  backLogoSubImage: string;
  backAvatarImage: string;
  textStyles: Record<TextSlot, TextStyle>;
}

export type LayerId =
  | 'front.badges'
  | 'front.info'
  | 'front.glare'
  | 'front.leaves'
  | 'front.holoB'
  | 'front.holoA'
  | 'front.pet'
  | 'front.character'
  | 'front.graffiti'
  | 'front.bgDots'
  | 'front.bgImage'
  | 'front.innerFrameFront'
  | 'front.bottomPanel'
  | 'front.innerFrame'
  | 'front.metalRim'
  | 'front.baseBorder'
  | 'front.glow'
  | 'back.goldSheen'
  | 'back.glare'
  | 'back.infoBar'
  | 'back.quote'
  | 'back.avatar'
  | 'back.logoGlow'
  | 'back.logoSub'
  | 'back.logo'
  | 'back.emblem'
  | 'back.innerLine'
  | 'back.ornaments'
  | 'back.goldRim'
  | 'back.baseRings'
  | 'back.glow';

export type LayerGroupId = 'info' | 'effects' | 'content' | 'frame';
export type LayerFieldId = keyof LayerOverride;
export type LayerFieldType = 'toggle' | 'percent' | 'number';

export interface LayerFieldDefinition {
  id: LayerFieldId;
  label: string;
  type: LayerFieldType;
  min?: number;
  max?: number;
  step?: number;
  default: number | boolean;
  unit?: string;
}

export interface LayerDefinition {
  id: LayerId;
  name: string;
  side: CardSide;
  group: LayerGroupId;
  fields: LayerFieldDefinition[];
}

export interface LayerOverride {
  visible?: boolean;
  opacity?: number;
  intensity?: number;
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  blur?: number;
}

export type LayerOverrides = Partial<Record<LayerId, LayerOverride>>;

export interface EditorDoc {
  projectName: string;
  card: CardData;
  overrides: LayerOverrides;
}

export type EditorSelection =
  | { type: 'card' }
  | { type: 'layer'; layerId: LayerId }
  | { type: 'none' };
