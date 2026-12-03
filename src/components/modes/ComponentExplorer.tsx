import React, { useState } from 'react';
import {
  COMPONENTS_DATA,
  findComponentByCanvasId,
  findComponentByGroup,
} from '../../data/componentsData';
import {
  ComponentGroupKey,
  ComponentId,
  ControlSignalKey,
  WireTone,
} from '../../types/mips';
import { SignalDetailCard } from '../common/SignalDetailCard';
import { DatapathCanvas } from '../svg/DatapathCanvas';
import { FullDatapathSvg } from '../svg/FullDatapathSvg';

const COMPONENT_RELATED_WIRES: Record<ComponentGroupKey, Record<string, WireTone>> = {
  pc: { 'pc-to-imem': 'pc', 'pc-to-add4': 'pc', 'muxpc-to-pc': 'pc' },
  'inst-mem': {
    'pc-to-imem': 'pc',
    'imem-bus': 'data',
    'inst-31-26': 'control',
    'inst-25-21': 'data',
    'inst-20-16-reg': 'data',
    'inst-15-11-mux': 'data',
    'inst-15-0': 'data',
  },
  registers: {
    'inst-25-21': 'data',
    'inst-20-16-reg': 'data',
    'muxregdst-to-reg': 'data',
    'muxmem-to-reg': 'writeback',
    'rd1-to-alu': 'data',
    'rd2-to-muxalu': 'data',
    'rd2-to-dmem': 'data',
    'ctrl-regwrite': 'control',
  },
  alu: {
    'rd1-to-alu': 'data',
    'muxalu-to-alu': 'data',
    'aluctrl-to-alu': 'control',
    'alu-to-dmem': 'data',
    'alu-to-muxmem': 'writeback',
    'alu-zero': 'control',
  },
  'data-mem': {
    'alu-to-dmem': 'data',
    'rd2-to-dmem': 'data',
    'dmem-to-muxmem': 'writeback',
    'ctrl-memread': 'control',
    'ctrl-memwrite': 'control',
  },
  mux: {
    'ctrl-regdst': 'control',
    'ctrl-alusrc': 'control',
    'ctrl-memtoreg': 'control',
    'and-pcsrc': 'control',
    'muxregdst-to-reg': 'data',
    'muxalu-to-alu': 'data',
    'muxmem-to-reg': 'writeback',
    'muxpc-to-pc': 'pc',
  },
  'sign-extend': {
    'inst-15-0': 'data',
    'sext-to-muxalu': 'data',
    'sext-to-sl2': 'pc',
  },
  'shift-left-2': {
    'sext-to-sl2': 'pc',
    'sl2-to-addbr': 'pc',
  },
  adder: {
    'pc-to-add4': 'pc',
    'const4-to-add4': 'pc',
    'add4-to-muxpc': 'pc',
    'add4-to-addbr': 'pc',
    'sl2-to-addbr': 'pc',
    'addbr-to-muxpc': 'pc',
  },
  control: {
    'inst-31-26': 'control',
    'ctrl-regdst': 'control',
    'ctrl-branch': 'control',
    'ctrl-memread': 'control',
    'ctrl-memtoreg': 'control',
    'ctrl-aluop': 'control',
    'ctrl-memwrite': 'control',
    'ctrl-alusrc': 'control',
    'ctrl-regwrite': 'control',
  },
  'alu-control': {
    'ctrl-aluop': 'control',
    'inst-5-0': 'control',
    'aluctrl-to-alu': 'control',
  },
  'and-gate': {
    'ctrl-branch': 'control',
    'alu-zero': 'control',
    'and-pcsrc': 'pc',
  },
  zero: {
    'alu-zero': 'control',
    'and-pcsrc': 'pc',
  },
};

export const ComponentExplorer: React.FC = () => {
  const [selectedGroup, setSelectedGroup] = useState<ComponentGroupKey>('pc');
  const [selectedSignal, setSelectedSignal] = useState<ControlSignalKey | null>(null);

  const info = findComponentByGroup(selectedGroup);

  const handleCanvasComponentClick = (cid: ComponentId) => {
    const comp = findComponentByCanvasId(cid);
    setSelectedSignal(null);
    setSelectedGroup(comp.id);
  };

  const handleSignalClick = (sig: ControlSignalKey) => {
    setSelectedSignal(sig);
  };

  return (
    <div className="workspace-3col">
      {/* Left sidebar: 13 components list */}
      <aside className="panel panel-left">
        <div className="panel-header">
          <h3>CPU 核心元件（13 項）</h3>
          <p className="panel-desc">點擊元件清單或直接點擊中央電路圖元件／控制線</p>
        </div>
        <div className="comp-list">
          {COMPONENTS_DATA.map((item) => {
            const active = !selectedSignal && selectedGroup === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`comp-list-btn ${active ? 'is-active' : ''}`}
                onClick={() => {
                  setSelectedSignal(null);
                  setSelectedGroup(item.id);
                }}
              >
                <div className="comp-list-top">
                  <span className="mono bold">{item.englishName.split(' ')[0]}</span>
                  <span className={`cat-tag cat-${item.category}`}>
                    {item.category === 'state'
                      ? '狀態'
                      : item.category === 'combinational'
                      ? '組合'
                      : item.category === 'control'
                      ? '控制'
                      : '旗標'}
                  </span>
                </div>
                <div className="comp-list-sub">{item.chineseName}</div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Center: Large interactive SVG */}
      <section className="panel-center">
        <DatapathCanvas
          title="元件互動探索：單週期 MIPS 資料通道"
          subtitle="依圖 4.17（p.289）重繪，點選任意方塊或控制線檢視用途與資料流向"
          exportFilename={`mips-component-${selectedGroup}.svg`}
        >
          <FullDatapathSvg
            caption={`目前檢視元件：${info.englishName}（${info.chineseName}）｜圖 4.17（p.289）`}
            wireTones={COMPONENT_RELATED_WIRES[selectedGroup]}
            activeComponents={info.canvasIds}
            selectedComponent={selectedSignal ? null : info.canvasIds[0]}
            selectedSignal={selectedSignal}
            onSelectComponent={handleCanvasComponentClick}
            onSelectSignal={handleSignalClick}
          />
        </DatapathCanvas>
      </section>

      {/* Right sidebar: 6-part deep explanation */}
      <aside className="panel panel-right">
        {selectedSignal ? (
          <div>
            <button
              type="button"
              className="btn-link"
              onClick={() => setSelectedSignal(null)}
            >
              ← 回到目前元件說明（{info.chineseName}）
            </button>
            <SignalDetailCard signalKey={selectedSignal} />
          </div>
        ) : (
          <div className="detail-card">
            <div className="detail-card-header">
              <div>
                <span className={`cat-tag cat-${info.category}`}>
                  {info.category === 'state'
                    ? '狀態元件（時脈觸發更新）'
                    : info.category === 'combinational'
                    ? '組合邏輯元件'
                    : info.category === 'control'
                    ? '控制邏輯元件'
                    : '狀態旗標訊號'}
                </span>
                <h3 className="detail-title">{info.englishName}</h3>
                <p className="detail-subtitle">{info.chineseName}</p>
              </div>
            </div>

            <dl className="detail-dl">
              <div>
                <dt>1. 為什麼需要這個元件？</dt>
                <dd>{info.whyNeeded}</dd>
              </div>
              <div>
                <dt>2. 它接收什麼資料？</dt>
                <dd>{info.inputs}</dd>
              </div>
              <div>
                <dt>3. 資料從哪裡來？</dt>
                <dd>{info.dataSource}</dd>
              </div>
              <div>
                <dt>4. 它對資料做了什麼處理？</dt>
                <dd>{info.operation}</dd>
              </div>
              <div>
                <dt>5. 處理完成後送到哪裡？</dt>
                <dd>{info.destination}</dd>
              </div>
              <div>
                <dt>6. 哪些指令需要使用它？</dt>
                <dd>
                  <div className="inst-pill-row">
                    {(['add', 'lw', 'sw', 'beq'] as const).map((k) => (
                      <span
                        key={k}
                        className={`inst-pill ${info.usedBy.includes(k) ? 'is-used' : 'is-unused'}`}
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1">{info.usedByNote}</p>
                </dd>
              </div>
            </dl>
            <div className="detail-ref">課本出處：{info.textbookRef}</div>
          </div>
        )}
      </aside>
    </div>
  );
};
