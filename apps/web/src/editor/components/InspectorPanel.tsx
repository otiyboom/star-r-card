import React from 'react';
import { toast } from 'sonner';
import { elementOptions } from '../defaults';
import { layerRegistryById } from '../layerRegistry';
import type {
  CardData,
  ElementType,
  LayerDefinition,
  LayerFieldDefinition,
  LayerOverride,
  StarLevel,
  StarsAlign,
  SubjectType,
  TextSlot,
  TextStyle,
} from '../types';
import type { useEditorState } from '../useEditorState';
import {
  ColorField,
  CollapsibleSection,
  Field,
  NumberSlider,
  SegmentedControl,
  TextField,
  ToggleField,
  type SegmentedOption,
} from './controls';
import { getLayerValues } from './rendererUtils';
import { SafeImage } from './SafeImage';
import { TextStyleEditor } from './TextStyleEditor';

export type EditorState = ReturnType<typeof useEditorState>;

const STAR_OPTIONS: SegmentedOption<string>[] = ([1, 2, 3, 4, 5] as StarLevel[]).map(
  (level) => ({ value: String(level), label: `${level} ★` }),
);
const ALIGN_OPTIONS: SegmentedOption<StarsAlign>[] = [
  { value: 'left', label: '左' },
  { value: 'center', label: '中' },
  { value: 'right', label: '右' },
];
const SUBJECT_OPTIONS: SegmentedOption<string>[] = [
  { value: 'anime', label: '二次元' },
  { value: 'real', label: '真人', disabled: true },
];
const ELEMENT_OPTIONS: SegmentedOption<ElementType>[] = elementOptions.map((element) => ({
  value: element.id,
  label: element.label,
}));
const GRAFFITI_MODE_OPTIONS: SegmentedOption<'text' | 'image'>[] = [
  { value: 'text', label: '文字' },
  { value: 'image', label: '图片' },
];
const IMAGE_FIELD_NAMES: Partial<Record<LayerDefinition['id'], string>> = {
  'front.pet': 'petImage',
  'front.character': 'characterImage',
  'front.graffiti': 'graffiti.src',
  'back.avatar': 'backAvatarImage',
  'back.logoSub': 'backLogoSubImage',
  'back.logo': 'backLogoImage',
};
const SAMPLE_GRAFFITI_SRC = '/assets/genshin/genshin-logo-cn.png';
const TEXT_SLOT_LABELS: Record<TextSlot, string> = {
  prefix: '称号排版',
  name: '名字排版',
  quote: '台词排版',
  graffiti: '涂鸦排版',
  backQuote: '卡背台词排版',
};

const CardInfoForm: React.FC<{ card: CardData; updateCard: EditorState['updateCard'] }> = ({
  card,
  updateCard,
}) => (
  <div className="inspector__form">
    <TextField label="称号（前缀）" value={card.prefix} onChange={(prefix) => updateCard({ prefix })} />
    <TextField label="名字" value={card.name} onChange={(name) => updateCard({ name })} />
    <TextField label="台词" multiline value={card.quote} onChange={(quote) => updateCard({ quote })} />
    <Field label="星级">
      <SegmentedControl
        label="星级"
        compact
        value={String(card.stars)}
        options={STAR_OPTIONS}
        onChange={(next) => updateCard({ stars: Number(next) as StarLevel })}
      />
    </Field>
    <Field label="星星对齐" hint="只影响星星那一行">
      <SegmentedControl
        label="星星对齐"
        value={card.starsAlign}
        options={ALIGN_OPTIONS}
        onChange={(starsAlign) => updateCard({ starsAlign })}
      />
    </Field>
    <Field label="题材">
      <SegmentedControl
        label="题材"
        value={card.subject}
        options={SUBJECT_OPTIONS}
        onChange={(subject) => updateCard({ subject: subject as SubjectType })}
      />
    </Field>
  </div>
);

const ReplaceImageButton: React.FC<{ field?: string }> = ({ field }) => (
  <button
    type="button"
    className="inspector__replace-button"
    aria-disabled="true"
    onClick={() => toast('v1 暂不支持上传')}
  >
    替换图片
    {field && <small>{field}</small>}
  </button>
);

const LayerInspector: React.FC<{ layer: LayerDefinition; editor: EditorState }> = ({ layer, editor }) => {
  const { card, overrides, updateCard, updateOverride, resetLayer, beginGesture, endGesture } = editor;
  const values = getLayerValues(layer.id, overrides);
  const imageField = IMAGE_FIELD_NAMES[layer.id];
  const updateTextStyle = (slot: TextSlot, patch: Partial<TextStyle>) => updateCard({
    textStyles: { ...card.textStyles, [slot]: { ...card.textStyles[slot], ...patch } },
  });

  const renderField = (field: LayerFieldDefinition) => {
    if (field.type === 'toggle') {
      return (
        <ToggleField
          key={field.id}
          label={field.label}
          checked={values.visible}
          onChange={(visible) => updateOverride(layer.id, { visible })}
        />
      );
    }
    const current = values[field.id] as number;
    const shared = {
      label: field.label,
      min: field.min ?? 0,
      max: field.max ?? 100,
      step: field.step ?? 1,
      unit: field.unit,
      onCommit: endGesture,
      onGestureStart: beginGesture,
    };
    if (field.type === 'percent') {
      return (
        <NumberSlider
          key={field.id}
          {...shared}
          value={Math.round(current * 100)}
          onChange={(next) => updateOverride(layer.id, { [field.id]: next / 100 } as LayerOverride)}
        />
      );
    }
    return (
      <NumberSlider
        key={field.id}
        {...shared}
        value={current}
        onChange={(next) => updateOverride(layer.id, { [field.id]: next } as LayerOverride)}
      />
    );
  };

  const renderSpecial = () => {
    if (layer.id === 'front.info') {
      return (
        <div className="inspector__section inspector__text-section">
          {(['prefix', 'name', 'quote'] as TextSlot[]).map((slot) => (
            <CollapsibleSection key={slot} title={TEXT_SLOT_LABELS[slot]} className="inspector__text-group">
              <TextStyleEditor
                style={card.textStyles[slot]}
                onChange={(patch) => updateTextStyle(slot, patch)}
                onCommit={endGesture}
                onGestureStart={beginGesture}
              />
            </CollapsibleSection>
          ))}
        </div>
      );
    }
    if (layer.id === 'back.quote') {
      return (
        <div className="inspector__section inspector__text-section">
          <CollapsibleSection title={TEXT_SLOT_LABELS.backQuote} className="inspector__text-group">
            <div className="text-style-editor">
              <p className="inspector__note">文案与正面台词同步，不单独编辑文案；以下仅调整卡背排版。</p>
              <TextStyleEditor
                style={card.textStyles.backQuote}
                onChange={(patch) => updateTextStyle('backQuote', patch)}
                onCommit={endGesture}
                onGestureStart={beginGesture}
              />
            </div>
          </CollapsibleSection>
        </div>
      );
    }
    if (layer.id === 'front.badges') {
      return (
        <div className="inspector__section">
          <Field label="元素徽章" hint="7 种元素共用岩元素占位图">
            <SegmentedControl
              label="元素徽章"
              compact
              value={card.badgesElement}
              options={ELEMENT_OPTIONS}
              onChange={(badgesElement) => {
                const element = elementOptions.find((option) => option.id === badgesElement);
                updateCard({ badgesElement, badgesLogoBg: element?.color ?? card.badgesLogoBg });
              }}
            />
          </Field>
          <ColorField
            label="徽章背景色"
            value={card.badgesLogoBg}
            onChange={(badgesLogoBg) => updateCard({ badgesLogoBg })}
          />
        </div>
      );
    }
    if (layer.id === 'front.graffiti') {
      return (
        <div className="inspector__section">
          <Field label="涂鸦模式">
            <SegmentedControl
              label="涂鸦模式"
              value={card.graffiti.kind}
              options={GRAFFITI_MODE_OPTIONS}
              onChange={(mode) => updateCard({
                graffiti: mode === 'image'
                  ? { kind: 'image', src: SAMPLE_GRAFFITI_SRC }
                  : { kind: 'text', text: card.graffiti.kind === 'text' ? card.graffiti.text : 'Genshin Impact' },
              })}
            />
          </Field>
          {card.graffiti.kind === 'image' ? (
            <>
              <div className="inspector__image-preview">
                <SafeImage src={card.graffiti.src} alt="涂鸦示例图" />
              </div>
              <ReplaceImageButton field="graffiti.src" />
            </>
          ) : (
            <>
              <TextField label="涂鸦文字" value={card.graffiti.text} onChange={(text) => updateCard({ graffiti: { kind: 'text', text } })} />
              <CollapsibleSection title={TEXT_SLOT_LABELS.graffiti} className="inspector__text-group">
                <TextStyleEditor
                  style={card.textStyles.graffiti}
                  onChange={(patch) => updateTextStyle('graffiti', patch)}
                  onCommit={endGesture}
                  onGestureStart={beginGesture}
                />
              </CollapsibleSection>
            </>
          )}
        </div>
      );
    }
    if (layer.id === 'front.bgImage') {
      return (
        <div className="inspector__section">
          <p className="inspector__note">背景图复用角色立绘 <code>characterImage</code>，不单独提供图片字段。</p>
        </div>
      );
    }
    if (imageField) {
      return (
        <div className="inspector__section">
          <ReplaceImageButton field={imageField} />
          {layer.id === 'front.pet' && !card.petImage && (
            <p className="inspector__note">未设置小动物图片，显示时使用内置占位图。</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="inspector__form">
      {layer.fields.map(renderField)}
      {renderSpecial()}
      <div className="inspector__footer">
        <button
          type="button"
          className="inspector__reset-button"
          onClick={() => {
            resetLayer(layer.id);
            toast.success(`已重置「${layer.name}」`);
          }}
        >
          重置图层
        </button>
      </div>
    </div>
  );
};

const EmptyState: React.FC<{ onSelectCard: () => void }> = ({ onSelectCard }) => (
  <div className="inspector__placeholder">
    <span className="inspector__empty-index">∅</span>
    <p>未选中任何条目</p>
    <small>在左栏选择「卡片信息」或一个图层</small>
    <button type="button" className="inspector__empty-button" onClick={onSelectCard}>选择卡片信息</button>
  </div>
);

interface InspectorPanelProps {
  editor: EditorState;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({ editor }) => {
  const { selection, card } = editor;
  let title = '检查器';
  let content: React.ReactNode = null;

  if (selection.type === 'card') {
    title = '卡片信息';
    content = <CardInfoForm card={card} updateCard={editor.updateCard} />;
  } else if (selection.type === 'layer') {
    const layer = layerRegistryById[selection.layerId];
    title = layer.name;
    content = <LayerInspector layer={layer} editor={editor} />;
  } else {
    content = (
      <EmptyState onSelectCard={() => editor.setSelection({ type: 'card' })} />
    );
  }

  return (
    <aside className="inspector" aria-label="属性检查器">
      <div className="editor-panel-header">
        <span>{title}</span>
        <small>检查器</small>
      </div>
      <div className="inspector__scroll">{content}</div>

      <style>{`
        .inspector {
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 0;
          overflow: hidden;
          border-left: 1px solid #2b2d33;
          background: #17181c;
          color: #d9d9de;
        }
        .inspector__scroll { flex: 1; min-height: 0; overflow: auto; padding: 16px 16px 28px; }
        .inspector__form { display: flex; flex-direction: column; gap: 16px; }
        .inspector__section { display: flex; flex-direction: column; gap: 14px; padding-top: 14px; border-top: 1px solid #27282e; }
        .inspector__text-section { gap: 0; }
        .inspector__text-group .collapsible__trigger { height: 28px; }
        .inspector__text-group .collapsible__content { padding: 10px 0 14px; }
        .text-style-editor { display: flex; flex-direction: column; gap: 14px; }
        .inspector__placeholder {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
          padding: 28px 18px;
          border: 1px dashed #32333b;
          border-radius: 10px;
          color: #91929a;
          font-size: 12px;
          line-height: 1.6;
        }
        .inspector__placeholder small { color: #5e5f67; font-size: 10px; }
        .inspector__empty-index { color: #4d4e56; font-size: 30px; line-height: 1; }
        .inspector__empty-button {
          margin-top: 10px;
          padding: 7px 10px;
          border: 1px solid #3a3b43;
          border-radius: 7px;
          color: #d9c08a;
          font-size: 11px;
        }
        .inspector__empty-button:hover { border-color: #9b814d; }
        .inspector__replace-button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 8px 10px;
          border: 1px dashed #3a3b43;
          border-radius: 7px;
          color: #5d5e66;
          background: #141518;
          font-size: 11px;
          cursor: not-allowed;
        }
        .inspector__replace-button small { color: #474849; font-size: 10px; }
        .inspector__image-preview {
          display: grid;
          place-items: center;
          height: 80px;
          padding: 10px;
          border: 1px solid #303138;
          border-radius: 8px;
          background: #101114;
        }
        .inspector__image-preview img { max-width: 100%; max-height: 100%; object-fit: contain; }
        .inspector__note { color: #7c7d85; font-size: 10px; line-height: 1.6; }
        .inspector__note code { color: #b9a479; }
        .inspector__footer { padding-top: 14px; border-top: 1px solid #27282e; }
        .inspector__reset-button {
          width: 100%;
          padding: 8px;
          border: 1px solid #3a3b43;
          border-radius: 7px;
          color: #d9c08a;
          font-size: 11px;
          transition: border-color 150ms ease, background 150ms ease;
        }
        .inspector__reset-button:hover { border-color: #9b814d; background: #1e1d1a; }
        .editor-panel-header {
          display: flex;
          flex: 0 0 50px;
          align-items: center;
          justify-content: space-between;
          padding: 0 18px;
          border-bottom: 1px solid #28292f;
          color: #e5e5e8;
          font-size: 12px;
          font-weight: 600;
        }
        .editor-panel-header small { color: #686972; font-size: 10px; font-weight: 400; }
      `}</style>
    </aside>
  );
};
