import React from 'react';
import { encodeMachineCodeFields } from '../../engine/simulator';
import { InstructionConfig } from '../../types/mips';

interface BitFieldBarProps {
  config: InstructionConfig;
}

export const BitFieldBar: React.FC<BitFieldBarProps> = ({ config }) => {
  const fields = encodeMachineCodeFields(config);
  const fullBinary = fields.map((f) => f.binary).join('');
  const hex = '0x' + parseInt(fullBinary, 2).toString(16).toUpperCase().padStart(8, '0');

  return (
    <div className="bitfield-card">
      <div className="bitfield-header">
        <span className="bitfield-title">
          32 位元機器碼欄位（{config.format}-Type 格式）
        </span>
        <span className="mono bitfield-hex">{hex}</span>
      </div>
      <div className="bitfield-strip">
        {fields.map((f) => {
          const width = f.binary.length;
          return (
            <div
              key={f.bits}
              className="bitfield-seg"
              style={{ flexGrow: width }}
              title={`${f.label}: ${f.meaning}`}
            >
              <div className="bitfield-seg-top">
                <span className="mono bold">{f.label}</span>
                <span className="mono muted">{f.bits}</span>
              </div>
              <div className="bitfield-seg-bin mono">{f.binary}</div>
              <div className="bitfield-seg-meta">{f.meaning}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
