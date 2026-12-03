import React from 'react';
import { CONTROL_SIGNALS_DATA } from '../../data/controlSignalsData';
import { ControlSignalKey, InstructionKind } from '../../types/mips';

interface SignalDetailCardProps {
  signalKey: ControlSignalKey;
  instructionKind?: InstructionKind;
  currentValue?: string;
}

export const SignalDetailCard: React.FC<SignalDetailCardProps> = ({
  signalKey,
  instructionKind = 'add',
  currentValue,
}) => {
  const info = CONTROL_SIGNALS_DATA[signalKey];
  const instSpec = info.byInstruction[instructionKind];

  return (
    <div className="detail-card signal-detail-card">
      <div className="detail-card-header">
        <div>
          <span className="badge badge-control">{info.bitWidth}</span>
          <h3 className="detail-title mono">{info.englishName}</h3>
          <p className="detail-subtitle">{info.chineseName}</p>
        </div>
        <div className="signal-val-pill mono">
          {currentValue ?? instSpec.value}
        </div>
      </div>

      <dl className="detail-dl">
        <div>
          <dt>訊號來源</dt>
          <dd>{info.source}</dd>
        </div>
        <div>
          <dt>訊號目的地</dt>
          <dd>{info.destination}</dd>
        </div>
        <div>
          <dt>0 的意義</dt>
          <dd>{info.meaning0}</dd>
        </div>
        <div>
          <dt>1 的意義</dt>
          <dd>{info.meaning1}</dd>
        </div>
        {info.dontCareNote && (
          <div>
            <dt>Don&apos;t Care (X) 說明</dt>
            <dd>{info.dontCareNote}</dd>
          </div>
        )}
        <div className="detail-highlight-box">
          <dt>為何目前指令（{instructionKind}）設定為 {instSpec.value}？</dt>
          <dd>{instSpec.why}</dd>
        </div>
        <div className="detail-danger-box">
          <dt>如果設定錯誤，會造成什麼結果？</dt>
          <dd>{instSpec.wrongImpact}</dd>
        </div>
      </dl>

      <div className="detail-ref">課本參考：{info.textbookRef}</div>
    </div>
  );
};
