import React from 'react';
import type { ArtBox, ArtRig, CardPackEntry } from './cardPackData';

interface CardPackCardProps {
  data: CardPackEntry;
  art: ArtRig;
}

const boxStyle = (box: ArtBox): React.CSSProperties => ({
  left: `${box.left}%`,
  top: `${box.top}%`,
  width: `${box.width}%`,
});

/** 单张卡的内容与角色拆件；位移、倾斜和光效变量由 CardPackStage 驱动 */
export const CardPackCard: React.FC<CardPackCardProps> = ({ data, art }) => (
  <>
    {/* 三层薄板叠出实体卡边，倾斜时贴边一侧会露出厚度 */}
    <i className="cp-slab" />
    <i className="cp-slab" />
    <i className="cp-slab" />

    <div className="cp-face">
      <div className="cp-win">
        <i className="cp-drop" />
      </div>
      <b className="cp-name">{data.name}</b>
      <span className="cp-type">{data.type}</span>
      <i className="cp-rule" />
      <span className="cp-no">No. {data.no}/120</span>
      <span className="cp-rar">{data.mark} {data.label}</span>
      <i className="cp-holo" />
      <i className="cp-glare" />
      <i className="cp-glaze">
        <i className="cp-gloss" />
      </i>
    </div>

    <div className="cp-pop" aria-hidden="true">
      <img className="cp-body" src={art.body} alt="" draggable={false} />
      {art.eyes.map((eye, index) => (
        <i className="cp-eye" key={index} style={boxStyle(eye)}>
          <img className="cp-pupil" src={eye.pupil} alt="" draggable={false} />
        </i>
      ))}
      <img className="cp-smile" style={boxStyle(art.mouth)} src={art.mouth.src} alt="" draggable={false} />
      {art.joy && (
        <img className="cp-joy" style={boxStyle(art.joy)} src={art.joy.src} alt="" draggable={false} />
      )}
    </div>
  </>
);
