import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Sliders } from 'lucide-react';
import { DEFAULT_INSTRUCTIONS } from '../../data/instructionsData';
import {
  getStandardControlSignals,
  SIMULATION_LIMITATIONS,
  simulateSingleCycle,
  standardToActualSignals,
} from '../../engine/simulator';
import {
  ActualControlSignals,
  ALUOpCode,
  BitValue,
  ControlSignalKey,
  InstructionConfig,
  InstructionKind,
} from '../../types/mips';
import { SignalDetailCard } from '../common/SignalDetailCard';
import { DatapathCanvas } from '../svg/DatapathCanvas';
import { FullDatapathSvg } from '../svg/FullDatapathSvg';

interface ControlSignalLabProps {
  instructionKind: InstructionKind;
}

export const ControlSignalLab: React.FC<ControlSignalLabProps> = ({
  instructionKind,
}) => {
  const [labMode, setLabMode] = useState<'standard' | 'free'>('free');
  const [config, setConfig] = useState<InstructionConfig>(
    DEFAULT_INSTRUCTIONS[instructionKind]
  );
  const [customSignals, setCustomSignals] = useState<ActualControlSignals>(() =>
    standardToActualSignals(getStandardControlSignals(instructionKind))
  );
  const [selectedSignal, setSelectedSignal] = useState<ControlSignalKey>('ALUSrc');

  useEffect(() => {
    setConfig(DEFAULT_INSTRUCTIONS[instructionKind]);
    setCustomSignals(standardToActualSignals(getStandardControlSignals(instructionKind)));
  }, [instructionKind]);

  const standardSignals = getStandardControlSignals(instructionKind);

  // In 'standard' mode we run standard signals; in 'free' mode we NEVER silently correct customSignals!
  const sim = useMemo(
    () =>
      labMode === 'standard'
        ? simulateSingleCycle(config)
        : simulateSingleCycle(config, customSignals),
    [config, customSignals, labMode]
  );

  const toggleBit = (
    key: 'RegDst' | 'ALUSrc' | 'MemtoReg' | 'RegWrite' | 'MemRead' | 'MemWrite' | 'Branch',
    val: BitValue
  ) => {
    setLabMode('free');
    setSelectedSignal(key);
    setCustomSignals((prev) => ({ ...prev, [key]: val }));
  };

  const setAluOp = (val: ALUOpCode) => {
    setLabMode('free');
    setSelectedSignal('ALUOp');
    setCustomSignals((prev) => ({ ...prev, ALUOp: val }));
  };

  const resetToStandard = () => {
    setCustomSignals(standardToActualSignals(standardSignals));
  };

  const bitSignals: Array<{
    key: 'RegDst' | 'ALUSrc' | 'MemtoReg' | 'RegWrite' | 'MemRead' | 'MemWrite' | 'Branch';
    hint0: string;
    hint1: string;
  }> = [
    { key: 'RegDst', hint0: '0: rt [20:16]', hint1: '1: rd [15:11]' },
    { key: 'ALUSrc', hint0: '0: Read data 2', hint1: '1: Sign-extend' },
    { key: 'MemtoReg', hint0: '0: ALU result', hint1: '1: Memory data' },
    { key: 'RegWrite', hint0: '0: 不寫暫存器', hint1: '1: 允許寫回' },
    { key: 'MemRead', hint0: '0: 不讀記憶體', hint1: '1: 讀取記憶體' },
    { key: 'MemWrite', hint0: '0: 不寫記憶體', hint1: '1: 寫入記憶體' },
    { key: 'Branch', hint0: '0: 非分支指令', hint1: '1: 分支指令' },
  ];

  // Emphasize the currently selected control wire on top of simulation wire tones
  const highlightedWireTones = useMemo(() => {
    const map = { ...sim.wireTones };
    const wireByKey: Partial<Record<ControlSignalKey, string>> = {
      RegDst: 'ctrl-regdst',
      ALUSrc: 'ctrl-alusrc',
      MemtoReg: 'ctrl-memtoreg',
      RegWrite: 'ctrl-regwrite',
      MemRead: 'ctrl-memread',
      MemWrite: 'ctrl-memwrite',
      Branch: 'ctrl-branch',
      ALUOp: 'ctrl-aluop',
      ALUControl: 'aluctrl-to-alu',
      Zero: 'alu-zero',
      PCSrc: 'and-pcsrc',
    };
    const wid = wireByKey[selectedSignal];
    if (wid && map[wid] !== 'error') {
      map[wid] = 'control';
    }
    return map;
  }, [sim.wireTones, selectedSignal]);

  return (
    <div className="lab-layout">
      {/* Top verdict & mode switcher */}
      <div className={`lab-banner ${sim.isCorrectResult ? 'is-ok' : 'is-err'}`}>
        <div className="lab-banner-left">
          {sim.isCorrectResult ? (
            <CheckCircle2 size={20} className="icon-ok" />
          ) : (
            <AlertTriangle size={20} className="icon-err" />
          )}
          <div>
            <div className="bold">
              <span className="mono">{config.assembly}</span> —{' '}
              {sim.isCorrectResult ? '指令結果正確' : `偵測到 ${sim.anomalies.length} 項異常訊號`}
            </div>
            <div className="small">{sim.summaryVerdict}</div>
          </div>
        </div>
        <div className="mode-toggle-group">
          <button
            type="button"
            className={`seg-btn ${labMode === 'standard' ? 'is-active' : ''}`}
            onClick={() => setLabMode('standard')}
          >
            標準設定（課本圖 4.18）
          </button>
          <button
            type="button"
            className={`seg-btn ${labMode === 'free' ? 'is-active' : ''}`}
            onClick={() => setLabMode('free')}
          >
            <Sliders size={14} /> 自由實驗模式
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={resetToStandard}
            title="將所有控制訊號重設回目前指令的標準設定"
          >
            <RotateCcw size={14} /> 重設標準值
          </button>
        </div>
      </div>

      <div className="workspace-3col">
        {/* Left: Control signal switches & editable machine state */}
        <aside className="panel panel-left">
          <div className="panel-header">
            <h3>控制訊號手動開關</h3>
            <p className="panel-desc">
              自由實驗不會自動修正錯誤訊號，切換後立即觀察 MUX 路徑與異常後果
            </p>
          </div>

          <div className="signal-switch-list">
            {bitSignals.map(({ key, hint0, hint1 }) => {
              const stdVal = standardSignals[key];
              const curVal = labMode === 'standard' ? sim.signals[key] : customSignals[key];
              const isWrong =
                labMode === 'free' && stdVal !== 'X' && curVal !== stdVal;
              const isDontCare = stdVal === 'X';
              return (
                <div
                  key={key}
                  className={`sig-switch-row ${selectedSignal === key ? 'is-selected' : ''} ${
                    isWrong ? 'is-wrong' : ''
                  }`}
                  onClick={() => setSelectedSignal(key)}
                >
                  <div className="sig-switch-head">
                    <span className="mono bold">{key}</span>
                    <span className="sig-std-tag mono">
                      標準: {String(stdVal)}
                      {isDontCare && sim.signals.RegWrite === 0 ? ' (Don\'t Care)' : ''}
                    </span>
                  </div>
                  <div className="sig-toggle-pair">
                    <button
                      type="button"
                      className={`toggle-bit ${curVal === 0 ? 'is-on' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBit(key, 0);
                      }}
                    >
                      {hint0}
                    </button>
                    <button
                      type="button"
                      className={`toggle-bit ${curVal === 1 ? 'is-on' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBit(key, 1);
                      }}
                    >
                      {hint1}
                    </button>
                  </div>
                </div>
              );
            })}

            {/* ALUOp 2-bit selector */}
            <div
              className={`sig-switch-row ${selectedSignal === 'ALUOp' ? 'is-selected' : ''} ${
                labMode === 'free' && customSignals.ALUOp !== standardSignals.ALUOp ? 'is-wrong' : ''
              }`}
              onClick={() => setSelectedSignal('ALUOp')}
            >
              <div className="sig-switch-head">
                <span className="mono bold">ALUOp (2-bit)</span>
                <span className="sig-std-tag mono">標準: {standardSignals.ALUOp}</span>
              </div>
              <div className="sig-toggle-triple">
                {(['00', '01', '10'] as ALUOpCode[]).map((op) => {
                  const curOp = labMode === 'standard' ? sim.signals.ALUOp : customSignals.ALUOp;
                  const lbl = op === '00' ? '00 加法' : op === '01' ? '01 減法' : '10 看funct';
                  return (
                    <button
                      key={op}
                      type="button"
                      className={`toggle-bit ${curOp === op ? 'is-on' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setAluOp(op);
                      }}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Editable test values */}
          <div className="state-editor">
            <h4>實驗輸入數值</h4>
            <div className="state-grid">
              <label>
                <span>PC</span>
                <input
                  type="number"
                  step={4}
                  value={config.initialPc}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, initialPc: Number(e.target.value) || 0 }))
                  }
                />
              </label>
              {config.format === 'I' && (
                <label>
                  <span>imm/offset</span>
                  <input
                    type="number"
                    value={config.immediate}
                    onChange={(e) => {
                      const v = Number(e.target.value) || 0;
                      setConfig((p) => ({
                        ...p,
                        immediate: v,
                        assembly:
                          p.kind === 'beq'
                            ? `beq ${p.rsName}, ${p.rtName}, ${v}`
                            : `${p.kind} ${p.rtName}, ${v}(${p.rsName})`,
                      }));
                    }}
                  />
                </label>
              )}
              {Object.entries(config.initialRegisters).map(([reg, val]) => (
                <label key={reg}>
                  <span className="mono">{reg}</span>
                  <input
                    type="number"
                    value={val}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        initialRegisters: {
                          ...p.initialRegisters,
                          [reg]: Number(e.target.value) || 0,
                        },
                      }))
                    }
                  />
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Center: Live reactive SVG */}
        <section className="panel-center">
          <DatapathCanvas
            title={`控制訊號實驗室：${config.assembly}`}
            subtitle={`ALU Control = ${sim.aluControlCode} (${sim.aluOperationName})｜ALU Result = ${sim.aluResult}｜Zero = ${sim.zero}｜PCSrc = ${sim.pcSrc}｜Next PC = ${sim.nextPc}`}
            exportFilename={`mips-lab-${instructionKind}.svg`}
          >
            <FullDatapathSvg
              caption={`控制訊號實驗室（${labMode === 'standard' ? '標準設定' : '自由實驗'}）｜${config.assembly}`}
              wireTones={highlightedWireTones}
              wireLabels={sim.wireLabels}
              showValues={true}
              animateFlow={true}
              activeComponents={sim.activeComponents}
              errorComponents={sim.errorComponents}
              selectedSignal={selectedSignal}
              muxSelections={{
                RegDst: sim.signals.RegDst,
                ALUSrc: sim.signals.ALUSrc,
                MemtoReg: sim.signals.MemtoReg,
                PCSrc: sim.pcSrc,
              }}
              onSelectSignal={(sig) => setSelectedSignal(sig)}
            />
          </DatapathCanvas>
        </section>

        {/* Right: Fault diagnosis + Live state diff + Signal causality */}
        <aside className="panel panel-right">
          <div className="right-stack">
            {/* Fault diagnosis panel */}
            <div className={`detail-card ${sim.anomalies.length > 0 ? 'card-error' : 'card-ok'}`}>
              <h4 className="card-heading">
                {sim.anomalies.length > 0
                  ? `異常診斷報告（${sim.anomalies.length} 項）`
                  : '執行結果驗證'}
              </h4>
              {sim.anomalies.length === 0 ? (
                <p className="small">
                  目前設定可正確完成 <code>{config.assembly}</code>。
                  {(instructionKind === 'sw' || instructionKind === 'beq') && (
                    <>
                      <br />
                      試試切換 <code>RegDst</code> 或 <code>MemtoReg</code>：因為 <code>RegWrite = 0</code>，你會發現結果完全不受影響，這正是 Don&apos;t Care (X) 的實證！
                    </>
                  )}
                </p>
              ) : (
                <ul className="anomaly-list">
                  {sim.anomalies.map((a) => (
                    <li key={a.signal}>
                      <strong>{a.title}</strong>
                      <p>{a.detail}</p>
                    </li>
                  ))}
                </ul>
              )}

              <div className="kv-grid mono mt-2">
                <div><span>ALU Input A</span><strong>{sim.aluInputA}</strong></div>
                <div><span>ALU Input B</span><strong>{sim.aluInputB}</strong></div>
                <div><span>ALU Control</span><strong>{sim.aluControlCode}</strong></div>
                <div><span>ALU Result</span><strong>{sim.aluResult}</strong></div>
                <div><span>Zero / PCSrc</span><strong>{sim.zero} / {sim.pcSrc}</strong></div>
                <div><span>Next PC</span><strong>{sim.nextPc}</strong></div>
              </div>

              <div className="after-state-box">
                <h5>實際狀態更新結果</h5>
                {sim.writtenRegister ? (
                  <p>
                    暫存器 <code>{sim.writtenRegister.name}</code>：{sim.writtenRegister.oldValue} →{' '}
                    <strong>{sim.writtenRegister.newValue}</strong>
                  </p>
                ) : (
                  <p className="muted">無暫存器寫入（RegWrite = 0）</p>
                )}
                {sim.writtenMemory ? (
                  <p>
                    記憶體 <code>Memory[{sim.writtenMemory.address}]</code> ←{' '}
                    <strong>{sim.writtenMemory.newValue}</strong>
                  </p>
                ) : (
                  <p className="muted">無記憶體寫入（MemWrite = 0）</p>
                )}
                {sim.warnings.length > 0 && (
                  <div className="detail-danger-box mt-1">
                    <strong>硬體限制與警告：</strong>
                    {sim.warnings.map((w, i) => (
                      <p key={i} className="small">{w}</p>
                    ))}
                  </div>
                )}
                <details className="mt-1 small muted">
                  <summary style={{ cursor: 'pointer' }}>檢視第 4 章教學模擬器範圍與限制</summary>
                  <ul className="bullet-list">
                    {SIMULATION_LIMITATIONS.map((lim, i) => (
                      <li key={i}>{lim}</li>
                    ))}
                  </ul>
                </details>
              </div>
            </div>

            {/* Selected signal causality */}
            <SignalDetailCard
              signalKey={selectedSignal}
              instructionKind={instructionKind}
              currentValue={
                selectedSignal === 'ALUControl'
                  ? sim.aluControlCode
                  : selectedSignal === 'Zero'
                  ? String(sim.zero)
                  : selectedSignal === 'PCSrc'
                  ? String(sim.pcSrc)
                  : String(sim.signals[selectedSignal])
              }
            />
          </div>
        </aside>
      </div>
    </div>
  );
};
