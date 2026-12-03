import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { findComponentByCanvasId } from '../../data/componentsData';
import { CONTROL_SIGNALS_DATA, MAIN_CONTROL_ORDER } from '../../data/controlSignalsData';
import { DEFAULT_INSTRUCTIONS, GUIDED_STEPS } from '../../data/instructionsData';
import { simulateSingleCycle } from '../../engine/simulator';
import {
  ComponentId,
  ControlSignalKey,
  InstructionConfig,
  InstructionKind,
} from '../../types/mips';
import { BitFieldBar } from '../common/BitFieldBar';
import { ScrollableNav } from '../common/ScrollableNav';
import { SignalDetailCard } from '../common/SignalDetailCard';
import { DatapathCanvas } from '../svg/DatapathCanvas';
import { FullDatapathSvg } from '../svg/FullDatapathSvg';

interface InstructionGuideProps {
  instructionKind: InstructionKind;
}

type BeqCase = 'equal' | 'not-equal' | 'negative';

const FIGURE_REF_BY_KIND: Record<InstructionKind, string> = {
  add: '圖 4.19 數據通道對於 R 型指令（add）的運作方式（課本 p.290）',
  lw: '圖 4.20 數據通道對於載入指令（lw）的運作方式（課本 p.291）',
  sw: '補充圖 S1 數據通道對於儲存指令（sw）的獨立執行路徑（依圖 4.17 繪製）',
  beq: '圖 4.21 數據通道對於相等時分支（beq）指令的運作方式（課本 p.292）',
};

export const InstructionGuide: React.FC<InstructionGuideProps> = ({
  instructionKind,
}) => {
  const [config, setConfig] = useState<InstructionConfig>(
    DEFAULT_INSTRUCTIONS[instructionKind]
  );
  const [beqCase, setBeqCase] = useState<BeqCase>('equal');
  const [viewMode, setViewMode] = useState<'step' | 'single-cycle'>('step');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showValues, setShowValues] = useState(true);
  const [selectedSignal, setSelectedSignal] = useState<ControlSignalKey | null>(null);
  const [selectedComp, setSelectedComp] = useState<ComponentId | null>(null);

  // Reset when switching instruction
  useEffect(() => {
    setConfig(DEFAULT_INSTRUCTIONS[instructionKind]);
    setBeqCase('equal');
    setStepIdx(0);
    setIsPlaying(false);
    setSelectedSignal(null);
    setSelectedComp(null);
  }, [instructionKind]);

  const steps = GUIDED_STEPS[instructionKind];
  const currentStep = steps[Math.min(stepIdx, steps.length - 1)];

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying || viewMode !== 'step') return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isPlaying, viewMode, steps.length]);

  const sim = useMemo(() => simulateSingleCycle(config), [config]);

  const applyBeqPreset = (preset: BeqCase) => {
    setBeqCase(preset);
    const base = DEFAULT_INSTRUCTIONS.beq;
    if (preset === 'equal') {
      setConfig({
        ...base,
        immediate: 3,
        assembly: 'beq $s1, $s2, 3',
        initialRegisters: { ...base.initialRegisters, $s1: 20, $s2: 20 },
      });
    } else if (preset === 'not-equal') {
      setConfig({
        ...base,
        immediate: 3,
        assembly: 'beq $s1, $s2, 3',
        initialRegisters: { ...base.initialRegisters, $s1: 20, $s2: 15 },
      });
    } else {
      setConfig({
        ...base,
        immediate: -2,
        assembly: 'beq $s1, $s2, -2',
        initialRegisters: { ...base.initialRegisters, $s1: 20, $s2: 20 },
      });
    }
  };

  const updateReg = (reg: string, val: number) => {
    if (Number.isNaN(val)) return;
    setConfig((prev) => ({
      ...prev,
      initialRegisters: { ...prev.initialRegisters, [reg]: val },
    }));
  };

  const updateMem = (addr: number, val: number) => {
    if (Number.isNaN(val)) return;
    setConfig((prev) => ({
      ...prev,
      initialMemory: { ...prev.initialMemory, [addr]: val },
    }));
  };

  const updateImm = (val: number) => {
    if (Number.isNaN(val)) return;
    setConfig((prev) => {
      const asm =
        prev.kind === 'beq'
          ? `beq ${prev.rsName}, ${prev.rtName}, ${val}`
          : `${prev.kind} ${prev.rtName}, ${val}(${prev.rsName})`;
      return { ...prev, immediate: val, assembly: asm };
    });
  };

  const updatePc = (val: number) => {
    if (Number.isNaN(val)) return;
    setConfig((prev) => ({ ...prev, initialPc: val }));
  };

  // Determine whether we have reached the end of guided steps (show summary control table only after reasoning!)
  const showFinalControlSummary = viewMode === 'single-cycle' || stepIdx >= steps.length - 1;

  const activeWires =
    viewMode === 'single-cycle' ? sim.wireTones : currentStep.highlightWires;
  const activeComps =
    viewMode === 'single-cycle' ? sim.activeComponents : currentStep.highlightComponents;
  const visibleBadges =
    viewMode === 'single-cycle' ? undefined : currentStep.valueBadges;

  return (
    <div className="guide-layout">
      {/* Top context strip: Purpose + Machine Code + beq scenario switcher */}
      <div className="guide-intro-bar">
        <div className="guide-intro-main">
          <div className="guide-asm-row">
            <span className="asm-chip mono">{config.assembly}</span>
            <span className="guide-purpose">{config.purpose}</span>
          </div>
          {instructionKind === 'beq' && (
            <ScrollableNav
              ariaLabel="beq 分支案例切換"
              activeKey={beqCase}
              className="beq-scroll-wrap"
              listClassName="beq-switcher"
              fadeSurface="surface"
            >
              <span className="switcher-label">分支案例：</span>
              <button
                type="button"
                role="tab"
                aria-selected={beqCase === 'equal'}
                className={`pill-btn ${beqCase === 'equal' ? 'is-active' : ''}`}
                onClick={() => applyBeqPreset('equal')}
              >
                相等跳躍（$s1=20, $s2=20, offset=3 → PC=1016）
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={beqCase === 'not-equal'}
                className={`pill-btn ${beqCase === 'not-equal' ? 'is-active' : ''}`}
                onClick={() => applyBeqPreset('not-equal')}
              >
                不相等不跳躍（$s1=20, $s2=15 → PC=1004）
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={beqCase === 'negative'}
                className={`pill-btn ${beqCase === 'negative' ? 'is-active' : ''}`}
                onClick={() => applyBeqPreset('negative')}
              >
                負數位移往回跳（offset=-2 → PC=996）
              </button>
            </ScrollableNav>
          )}
        </div>
        <div className="mode-toggle-group">
          <button
            type="button"
            className={`seg-btn ${viewMode === 'step' ? 'is-active' : ''}`}
            onClick={() => setViewMode('step')}
          >
            逐步導覽觀察
          </button>
          <button
            type="button"
            className={`seg-btn ${viewMode === 'single-cycle' ? 'is-active' : ''}`}
            onClick={() => {
              setIsPlaying(false);
              setViewMode('single-cycle');
            }}
          >
            <Layers size={14} /> 完整單週期總覽
          </button>
        </div>
      </div>

      {/* Main 3-column workspace */}
      <div className="workspace-3col">
        {/* Left: Steps & editable pre-execution state */}
        <aside className="panel panel-left">
          <div className="panel-header">
            <h3>
              {viewMode === 'step'
                ? `教學觀察步驟（${stepIdx + 1} / ${steps.length}）`
                : '單週期並行運作說明'}
            </h3>
            <p className="panel-notice">
              注意：逐步拆解是為了方便理解因果順序，並非多個 CPU 時脈週期；單週期 CPU 的組合邏輯在同一週期並行傳遞，狀態元件於時脈邊緣同步更新。
            </p>
          </div>

          {viewMode === 'step' ? (
            <ol className="step-list">
              {steps.map((s, idx) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className={`step-item-btn ${idx === stepIdx ? 'is-active' : ''} ${
                      idx < stepIdx ? 'is-done' : ''
                    }`}
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(idx);
                    }}
                  >
                    <span className="step-num">{idx + 1}</span>
                    <span className="step-text">{s.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <div className="single-cycle-box">
              <p>
                <strong>真實單週期硬體行為：</strong>
                本模式同步顯示 <code>{config.assembly}</code> 在單一時脈週期內所有有效資料通道、並行計算的 PC+4／分支位址，以及所有控制訊號狀態。
              </p>
              <p className="mt-2">
                執行結果摘要：
                <br />• ALU 運算：<span className="mono">{sim.aluInputA} ({sim.aluOperationName}) {sim.aluInputB} = {sim.aluResult}</span>
                <br />• Zero = <span className="mono">{sim.zero}</span>，PCSrc = <span className="mono">{sim.pcSrc}</span>
                <br />• Next PC = <span className="mono bold">{sim.nextPc}</span>
                {sim.writtenRegister && (
                  <>
                    <br />• 暫存器寫回：<span className="mono bold">{sim.writtenRegister.name} ← {sim.writtenRegister.newValue}</span>
                  </>
                )}
                {sim.writtenMemory && (
                  <>
                    <br />• 記憶體寫入：<span className="mono bold">Memory[{sim.writtenMemory.address}] ← {sim.writtenMemory.newValue}</span>
                  </>
                )}
              </p>
            </div>
          )}

          {/* Editable Pre-Execution State */}
          <div className="state-editor">
            <h4>執行前狀態（可即時修改驗證）</h4>
            <div className="state-grid">
              <label>
                <span>PC</span>
                <input
                  type="number"
                  step={4}
                  value={config.initialPc}
                  onChange={(e) => updatePc(Number(e.target.value))}
                />
              </label>
              {config.format === 'I' && (
                <label>
                  <span>{config.kind === 'beq' ? 'offset (words)' : 'offset (bytes)'}</span>
                  <input
                    type="number"
                    value={config.immediate}
                    onChange={(e) => updateImm(Number(e.target.value))}
                  />
                </label>
              )}
              {Object.entries(config.initialRegisters).map(([reg, val]) => (
                <label key={reg}>
                  <span className="mono">{reg}</span>
                  <input
                    type="number"
                    value={val}
                    onChange={(e) => updateReg(reg, Number(e.target.value))}
                  />
                </label>
              ))}
              {(instructionKind === 'lw' || instructionKind === 'sw') && (
                <label>
                  <span className="mono">Mem[{sim.aluResult}]</span>
                  <input
                    type="number"
                    value={config.initialMemory[sim.aluResult] ?? 0}
                    onChange={(e) => updateMem(sim.aluResult, Number(e.target.value))}
                  />
                </label>
              )}
            </div>
          </div>
        </aside>

        {/* Center: Large SVG + Playback Controls + BitField */}
        <section className="panel-center">
          <DatapathCanvas
            title={
              viewMode === 'step'
                ? `步驟 ${stepIdx + 1}：${currentStep.title}`
                : `完整單週期執行：${config.assembly}`
            }
            subtitle={FIGURE_REF_BY_KIND[instructionKind]}
            exportFilename={`mips-${instructionKind}-${viewMode}.svg`}
            toolbarExtra={
              <button
                type="button"
                className={`icon-btn ${showValues ? 'is-toggled' : ''}`}
                onClick={() => setShowValues((v) => !v)}
                title="切換顯示即時數值標籤"
              >
                <Eye size={15} />
                <span className="btn-label-sm">數值</span>
              </button>
            }
          >
            <FullDatapathSvg
              caption={FIGURE_REF_BY_KIND[instructionKind]}
              wireTones={activeWires}
              wireLabels={sim.wireLabels}
              visibleBadges={visibleBadges}
              showValues={showValues}
              animateFlow={true}
              activeComponents={activeComps}
              selectedComponent={selectedComp}
              selectedSignal={selectedSignal}
              muxSelections={{
                RegDst: sim.signals.RegDst,
                ALUSrc: sim.signals.ALUSrc,
                MemtoReg: sim.signals.MemtoReg,
                PCSrc: sim.pcSrc,
              }}
              onSelectComponent={(cid) => {
                setSelectedSignal(null);
                setSelectedComp(cid);
              }}
              onSelectSignal={(sig) => {
                setSelectedComp(null);
                setSelectedSignal(sig);
              }}
            />
          </DatapathCanvas>

          {/* Bottom playback bar */}
          <div className="playback-bar no-print">
            <div className="playback-buttons">
              <button
                type="button"
                className="btn-secondary"
                disabled={viewMode !== 'step' || stepIdx === 0}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((s) => Math.max(0, s - 1));
                }}
              >
                <ChevronLeft size={16} /> 上一步
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (viewMode !== 'step') {
                    setViewMode('step');
                    setStepIdx(0);
                    setIsPlaying(true);
                    return;
                  }
                  if (stepIdx >= steps.length - 1) setStepIdx(0);
                  setIsPlaying((p) => !p);
                }}
              >
                {isPlaying ? (
                  <>
                    <Pause size={16} /> 暫停
                  </>
                ) : (
                  <>
                    <Play size={16} /> 自動播放
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={viewMode !== 'step' || stepIdx >= steps.length - 1}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((s) => Math.min(steps.length - 1, s + 1));
                }}
              >
                下一步 <ChevronRight size={16} />
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setIsPlaying(false);
                  setViewMode('step');
                  setStepIdx(0);
                }}
              >
                <RotateCcw size={15} /> 重新開始
              </button>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width:
                    viewMode === 'single-cycle'
                      ? '100%'
                      : `${((stepIdx + 1) / steps.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* 32-bit machine code breakdown */}
          <BitFieldBar config={config} />
        </section>

        {/* Right: Step explanation, live data values, and emergent control signals */}
        <aside className="panel panel-right">
          {selectedSignal ? (
            <div>
              <button
                type="button"
                className="btn-link"
                onClick={() => setSelectedSignal(null)}
              >
                ← 回到步驟解說與即時數值
              </button>
              <SignalDetailCard
                signalKey={selectedSignal}
                instructionKind={instructionKind}
                currentValue={
                  selectedSignal === 'ALUControl'
                    ? `${sim.aluControlCode} (${sim.aluOperationName})`
                    : selectedSignal === 'Zero'
                    ? String(sim.zero)
                    : selectedSignal === 'PCSrc'
                    ? String(sim.pcSrc)
                    : String(sim.standardSignals[selectedSignal])
                }
              />
            </div>
          ) : selectedComp ? (
            <div>
              <button
                type="button"
                className="btn-link"
                onClick={() => setSelectedComp(null)}
              >
                ← 回到步驟解說與即時數值
              </button>
              {(() => {
                const c = findComponentByCanvasId(selectedComp);
                return (
                  <div className="detail-card">
                    <h3 className="detail-title">{c.englishName}</h3>
                    <p className="detail-subtitle">{c.chineseName}</p>
                    <dl className="detail-dl">
                      <div>
                        <dt>為何需要</dt>
                        <dd>{c.whyNeeded}</dd>
                      </div>
                      <div>
                        <dt>處理動作</dt>
                        <dd>{c.operation}</dd>
                      </div>
                      <div>
                        <dt>輸出目的地</dt>
                        <dd>{c.destination}</dd>
                      </div>
                    </dl>
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="right-stack">
              {/* Current step pedagogical explanation */}
              {viewMode === 'step' && (
                <div className="detail-card">
                  <span className="badge badge-data">步驟 {stepIdx + 1} 解說</span>
                  <h3 className="detail-title mt-1">{currentStep.title}</h3>
                  <p className="step-desc">{currentStep.description}</p>
                  <div className="hardware-note">{currentStep.hardwareNote}</div>
                  {currentStep.keyQuestion && (
                    <div className="qa-box">
                      <div className="qa-q">考點思考：{currentStep.keyQuestion}</div>
                      <div className="qa-a">{currentStep.keyAnswer}</div>
                    </div>
                  )}
                </div>
              )}

              {/* Live datapath values */}
              <div className="detail-card">
                <h4 className="card-heading">目前資料通道即時數值</h4>
                <div className="kv-grid mono">
                  <div><span>PC</span><strong>{sim.pc}</strong></div>
                  <div><span>PC + 4</span><strong>{sim.pcPlus4}</strong></div>
                  <div><span>Read Data 1</span><strong>{sim.readData1}</strong></div>
                  <div><span>Read Data 2</span><strong>{sim.readData2}</strong></div>
                  <div><span>Sign-extend</span><strong>{sim.signExtendedImm}</strong></div>
                  <div><span>ALU Input B</span><strong>{sim.aluInputB}</strong></div>
                  <div><span>ALU Control</span><strong>{sim.aluControlCode}</strong></div>
                  <div><span>ALU Result</span><strong>{sim.aluResult}</strong></div>
                  <div><span>Zero / PCSrc</span><strong>{sim.zero} / {sim.pcSrc}</strong></div>
                  <div><span>Next PC</span><strong className="text-pc">{sim.nextPc}</strong></div>
                </div>

                <div className="after-state-box">
                  <h5>執行後狀態變化</h5>
                  {sim.writtenRegister ? (
                    <p className="text-wb">
                      暫存器更新：<code>{sim.writtenRegister.name}</code> 由 {sim.writtenRegister.oldValue} → <strong>{sim.writtenRegister.newValue}</strong>
                    </p>
                  ) : (
                    <p className="muted">暫存器無變更（RegWrite = 0）</p>
                  )}
                  {sim.writtenMemory ? (
                    <p className="text-wb">
                      記憶體更新：<code>Memory[{sim.writtenMemory.address}]</code> ← <strong>{sim.writtenMemory.newValue}</strong>
                    </p>
                  ) : (
                    <p className="muted">資料記憶體無寫入（MemWrite = 0）</p>
                  )}
                </div>
              </div>

              {/* Emergent control signals: show only step-relevant signals while stepping, full table at end! */}
              <div className="detail-card">
                <h4 className="card-heading">
                  {showFinalControlSummary
                    ? `${instructionKind} 控制訊號總表（點擊看因果）`
                    : '本步驟帶出的控制訊號（點擊看詳解）'}
                </h4>
                {!showFinalControlSummary && currentStep.focusSignals.length === 0 ? (
                  <p className="muted small">
                    本步驟著重於指令需求與資料流向，控制訊號將於下一步依需求自然帶出。
                  </p>
                ) : (
                  <div className="sig-chip-list">
                    {(showFinalControlSummary
                      ? [...MAIN_CONTROL_ORDER, 'ALUControl' as const, 'Zero' as const, 'PCSrc' as const]
                      : currentStep.focusSignals
                    ).map((sig) => {
                      const val =
                        sig === 'ALUControl'
                          ? sim.aluControlCode
                          : sig === 'Zero'
                          ? String(sim.zero)
                          : sig === 'PCSrc'
                          ? String(sim.pcSrc)
                          : String(sim.standardSignals[sig]);
                      return (
                        <button
                          key={sig}
                          type="button"
                          className="sig-chip"
                          onClick={() => setSelectedSignal(sig)}
                          title={CONTROL_SIGNALS_DATA[sig].chineseName}
                        >
                          <span className="mono">{sig}</span>
                          <strong className="mono">{val}</strong>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
