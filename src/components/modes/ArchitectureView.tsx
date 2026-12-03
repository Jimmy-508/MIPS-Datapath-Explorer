import React, { useState } from 'react';
import { findComponentByCanvasId } from '../../data/componentsData';
import { TEXTBOOK_VERIFICATION_NOTES } from '../../data/textbookTables';
import {
  ArchitectureLayer,
  ComponentId,
  ControlSignalKey,
  EvolutionFigureId,
  WireTone,
} from '../../types/mips';
import { SignalDetailCard } from '../common/SignalDetailCard';
import { ScrollableNav } from '../common/ScrollableNav';
import { DatapathCanvas } from '../svg/DatapathCanvas';
import { Fig42BasicSvg } from '../svg/Fig42BasicSvg';
import { Fig411IntegratedSvg } from '../svg/Fig411IntegratedSvg';
import { Fig415MuxSvg } from '../svg/Fig415MuxSvg';
import { Fig424JumpSvg } from '../svg/Fig424JumpSvg';
import { FullDatapathSvg } from '../svg/FullDatapathSvg';
import {
  Alu4BitCodeTable,
  Fig412Table,
  Fig413Table,
  Fig414FormatsTable,
  Fig416Table,
  Fig418Table,
  Fig422Table,
} from '../tables/TextbookTables';

const LAYER_OPTIONS: { id: ArchitectureLayer; label: string; desc: string }[] = [
  { id: 'all', label: '完整顯示', desc: '顯示所有資料通道、控制訊號與 PC 更新路徑。' },
  { id: 'data', label: '資料線', desc: '僅突出 32 位元資料與指令位元匯流排，隱藏控制線干擾。' },
  { id: 'control', label: '控制訊號線', desc: '單獨追蹤 Control、ALU Control 與 Branch AND Gate 所產生的所有控制訊號。' },
  { id: 'pc', label: 'PC 更新路徑', desc: '追蹤 PC → PC+4 加法器、Sign-extend → Shift left 2 → 分支加法器 → PCSrc MUX → PC。' },
  { id: 'register', label: '暫存器讀取與寫回', desc: '追蹤 rs/rt/rd、RegDst MUX、Registers、MemtoReg MUX 與寫回回饋匯流排。' },
  { id: 'memory', label: '記憶體讀取與寫入', desc: '追蹤 ALU 算出位址、Read data 2 送 Write data、MemRead/MemWrite 與 Read data 輸出。' },
  { id: 'alu-control', label: 'ALU 控制路徑', desc: '釐清 opcode → Control (2-bit ALUOp) + funct[5:0] → ALU Control (4-bit) → ALU 兩階層解碼。' },
];

function getLayerWires(layer: ArchitectureLayer): Record<string, WireTone> {
  const dataWires: Record<string, WireTone> = {
    'pc-to-imem': 'data',
    'imem-bus': 'data',
    'inst-25-21': 'data',
    'inst-20-16-reg': 'data',
    'inst-20-16-mux': 'data',
    'inst-15-11-mux': 'data',
    'muxregdst-to-reg': 'data',
    'inst-15-0': 'data',
    'rd1-to-alu': 'data',
    'rd2-to-muxalu': 'data',
    'rd2-to-dmem': 'data',
    'sext-to-muxalu': 'data',
    'muxalu-to-alu': 'data',
    'alu-to-dmem': 'data',
    'alu-to-muxmem': 'writeback',
    'dmem-to-muxmem': 'writeback',
    'muxmem-to-reg': 'writeback',
  };
  const controlWires: Record<string, WireTone> = {
    'inst-31-26': 'control',
    'inst-5-0': 'control',
    'ctrl-regdst': 'control',
    'ctrl-branch': 'control',
    'ctrl-memread': 'control',
    'ctrl-memtoreg': 'control',
    'ctrl-aluop': 'control',
    'ctrl-memwrite': 'control',
    'ctrl-alusrc': 'control',
    'ctrl-regwrite': 'control',
    'aluctrl-to-alu': 'control',
    'alu-zero': 'control',
    'and-pcsrc': 'control',
  };
  const pcWires: Record<string, WireTone> = {
    'pc-to-imem': 'pc',
    'pc-to-add4': 'pc',
    'const4-to-add4': 'pc',
    'add4-to-muxpc': 'pc',
    'add4-to-addbr': 'pc',
    'inst-15-0': 'pc',
    'sext-to-sl2': 'pc',
    'sl2-to-addbr': 'pc',
    'addbr-to-muxpc': 'pc',
    'ctrl-branch': 'control',
    'alu-zero': 'control',
    'and-pcsrc': 'pc',
    'muxpc-to-pc': 'pc',
  };

  switch (layer) {
    case 'all':
      return { ...dataWires, ...pcWires, ...controlWires };
    case 'data':
      return dataWires;
    case 'control':
      return controlWires;
    case 'pc':
      return pcWires;
    case 'register':
      return {
        'imem-bus': 'data',
        'inst-25-21': 'data',
        'inst-20-16-reg': 'data',
        'inst-20-16-mux': 'data',
        'inst-15-11-mux': 'data',
        'muxregdst-to-reg': 'data',
        'ctrl-regdst': 'control',
        'ctrl-regwrite': 'control',
        'rd1-to-alu': 'data',
        'rd2-to-muxalu': 'data',
        'rd2-to-dmem': 'data',
        'alu-to-muxmem': 'writeback',
        'dmem-to-muxmem': 'writeback',
        'ctrl-memtoreg': 'control',
        'muxmem-to-reg': 'writeback',
      };
    case 'memory':
      return {
        'rd1-to-alu': 'data',
        'inst-15-0': 'data',
        'sext-to-muxalu': 'data',
        'muxalu-to-alu': 'data',
        'alu-to-dmem': 'data',
        'rd2-to-dmem': 'writeback',
        'dmem-to-muxmem': 'writeback',
        'ctrl-memread': 'control',
        'ctrl-memwrite': 'control',
        'ctrl-memtoreg': 'control',
        'muxmem-to-reg': 'writeback',
      };
    case 'alu-control':
      return {
        'inst-31-26': 'control',
        'ctrl-aluop': 'control',
        'inst-15-0': 'data',
        'inst-5-0': 'control',
        'aluctrl-to-alu': 'control',
      };
  }
}

const EVOLUTION_STEPS: {
  id: EvolutionFigureId;
  label: string;
  page: string;
  added: string;
  why: string;
}[] = [
  {
    id: 'fig4.2',
    label: '圖 4.2 基本資料通道',
    page: 'p.270',
    added: 'PC、指令記憶體、兩個加法器、暫存器檔案、ALU、資料記憶體、控制單元與 3 個基本 MUX',
    why: '建立高階概念：讓學生先看懂指令擷取、暫存器存取、ALU、記憶體與 PC 分支的基本骨架，以及為何共用單元需要多工器。',
  },
  {
    id: 'fig4.11',
    label: '圖 4.11 整合式資料通道',
    page: 'p.282',
    added: '加入 Sign-extend（16→32 位元符號延伸）與 Shift left 2（分支偏移 ×4），具體標示 PCSrc、ALUSrc、MemtoReg 等控制埠',
    why: '將指令擷取（圖 4.6）、分支（圖 4.9）與 R/lw/sw（圖 4.10）真正整合為一套可同時支援多種指令的資料通道。',
  },
  {
    id: 'fig4.15',
    label: '圖 4.15 加入選擇器與 ALU Control',
    page: 'p.287',
    added: '新增 RegDst MUX（選 rt[20:16] 或 rd[15:11]）、完整指令位元欄位標示、所有 MUX 的 0/1 腳位與次級解碼器 ALU Control',
    why: '解決 R 型寫 rd 與 lw 寫 rt 的目的暫存器欄位差異，並將 ALU 4 位元控制碼交由兩階層解碼（ALUOp + funct）產生。',
  },
  {
    id: 'fig4.17',
    label: '圖 4.17 完整控制單元與資料通道',
    page: 'p.289',
    added: '正式加入主控制單元 Control（輸入 Instruction[31–26]）與 Branch AND Gate（Branch AND Zero = PCSrc），連通全部控制線',
    why: '完成期末考核心的單週期 MIPS CPU（完整支援 add/sub/AND/OR/slt、lw、sw、beq），所有控制訊號皆可由 opcode 自動解碼。',
  },
  {
    id: 'fig4.24',
    label: '圖 4.24 包含 Jump 的完整架構',
    page: 'p.295',
    added: '新增 Jump 控制訊號、上方 26→28 位元 Shift left 2、與 PC+4[31–28] 串接成 32 位元跳躍位址，以及右上角 Jump MUX（1=Jump, 0=PCSrc MUX）',
    why: '延伸基本單週期設計以支援無條件跳躍指令 j（opcode = 000010），展示如何在不破壞原資料通道下擴充新指令。',
  },
];

export const ArchitectureView: React.FC = () => {
  const [subTab, setSubTab] = useState<'layers' | 'evolution' | 'tables'>('layers');
  const [layer, setLayer] = useState<ArchitectureLayer>('all');
  const [evolutionId, setEvolutionId] = useState<EvolutionFigureId>('fig4.2');
  const [selectedComp, setSelectedComp] = useState<ComponentId | null>(null);
  const [selectedSignal, setSelectedSignal] = useState<ControlSignalKey | null>(null);

  const currentEvo = EVOLUTION_STEPS.find((e) => e.id === evolutionId)!;
  const currentLayerInfo = LAYER_OPTIONS.find((l) => l.id === layer)!;

  return (
    <div className="arch-layout">
      <ScrollableNav
        ariaLabel="完整架構檢視子頁面"
        activeKey={subTab}
        className="subtab-scroll-wrap"
        listClassName="subtab-bar"
        fadeSurface="page"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'layers'}
          className={`seg-btn ${subTab === 'layers' ? 'is-active' : ''}`}
          onClick={() => setSubTab('layers')}
        >
          圖 4.17 分層訊號檢視
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'evolution'}
          className={`seg-btn ${subTab === 'evolution' ? 'is-active' : ''}`}
          onClick={() => setSubTab('evolution')}
        >
          架構演進（圖 4.2 → 圖 4.24）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'tables'}
          className={`seg-btn ${subTab === 'tables' ? 'is-active' : ''}`}
          onClick={() => setSubTab('tables')}
        >
          課本控制對照表與真值表（圖 4.12～4.22）
        </button>
      </ScrollableNav>

      {subTab === 'layers' && (
        <div className="workspace-3col">
          <aside className="panel panel-left">
            <div className="panel-header">
              <h3>獨立路徑篩選</h3>
              <p className="panel-desc">選擇欲單獨觀察的電路分層</p>
            </div>
            <div className="layer-list">
              {LAYER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`comp-list-btn ${layer === opt.id ? 'is-active' : ''}`}
                  onClick={() => setLayer(opt.id)}
                >
                  <div className="bold">{opt.label}</div>
                  <div className="comp-list-sub">{opt.desc}</div>
                </button>
              ))}
            </div>
          </aside>

          <section className="panel-center">
            <DatapathCanvas
              title={`完整單週期資料通道 — ${currentLayerInfo.label}`}
              subtitle="圖 4.17（課本 p.289）｜點擊元件或控制線檢視完整說明"
              exportFilename={`mips-layer-${layer}.svg`}
            >
              <FullDatapathSvg
                caption={`圖 4.17 完整單週期資料通道（分層：${currentLayerInfo.label}；課本 p.289）`}
                wireTones={getLayerWires(layer)}
                animateFlow={layer !== 'all'}
                selectedComponent={selectedComp}
                selectedSignal={selectedSignal}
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
          </section>

          <aside className="panel panel-right">
            {selectedSignal ? (
              <SignalDetailCard signalKey={selectedSignal} />
            ) : selectedComp ? (
              (() => {
                const c = findComponentByCanvasId(selectedComp);
                return (
                  <div className="detail-card">
                    <h3 className="detail-title">{c.englishName}</h3>
                    <p className="detail-subtitle">{c.chineseName}</p>
                    <dl className="detail-dl">
                      <div><dt>為什麼需要？</dt><dd>{c.whyNeeded}</dd></div>
                      <div><dt>輸入來源</dt><dd>{c.dataSource}</dd></div>
                      <div><dt>處理動作</dt><dd>{c.operation}</dd></div>
                      <div><dt>輸出目的地</dt><dd>{c.destination}</dd></div>
                    </dl>
                    <div className="detail-ref">{c.textbookRef}</div>
                  </div>
                );
              })()
            ) : (
              <div className="detail-card">
                <h3 className="detail-title">目前分層：{currentLayerInfo.label}</h3>
                <p className="mt-2">{currentLayerInfo.desc}</p>
                <div className="hardware-note mt-2">
                  <strong>關鍵區分提醒：</strong>
                  <ul className="bullet-list">
                    <li><code>ALUOp</code>（2-bit）：主控制單元 Control 輸出給 ALU Control。</li>
                    <li><code>ALU Control</code>（4-bit）：ALU Control 結合 ALUOp 與 funct 輸出給 ALU。</li>
                    <li><code>Zero</code>（1-bit）：ALU 依據減法結果是否為 0 輸出。</li>
                    <li><code>PCSrc</code>（1-bit）：AND Gate 計算 Branch AND Zero 產生，非 Control 直接輸出。</li>
                  </ul>
                </div>
                <p className="muted small mt-2">點擊中央電路圖中任一元件或橘色控制線，可在此顯示詳細因果說明。</p>
              </div>
            )}
          </aside>
        </div>
      )}

      {subTab === 'evolution' && (
        <div className="evolution-container">
          <ScrollableNav
            ariaLabel="架構演進圖表步驟"
            activeKey={evolutionId}
            className="evo-scroll-wrap"
            listClassName="evolution-stepper"
            fadeSurface="page"
          >
            {EVOLUTION_STEPS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={evolutionId === st.id}
                className={`evo-step-btn ${evolutionId === st.id ? 'is-active' : ''}`}
                onClick={() => setEvolutionId(st.id)}
              >
                <span className="evo-num">{idx + 1}</span>
                <div>
                  <div className="bold">{st.label}</div>
                  <div className="small muted">課本 {st.page}</div>
                </div>
              </button>
            ))}
          </ScrollableNav>

          <div className="evo-reason-banner">
            <div>
              <strong>本階段新增元件：</strong>
              {currentEvo.added}
            </div>
            <div className="mt-1">
              <strong>為什麼必須新增：</strong>
              {currentEvo.why}
            </div>
          </div>

          <DatapathCanvas
            title={`${currentEvo.label}（課本 ${currentEvo.page}）`}
            exportFilename={`mips-${currentEvo.id}.svg`}
            showLegend={evolutionId === 'fig4.17'}
          >
            {evolutionId === 'fig4.2' && <Fig42BasicSvg />}
            {evolutionId === 'fig4.11' && <Fig411IntegratedSvg />}
            {evolutionId === 'fig4.15' && <Fig415MuxSvg />}
            {evolutionId === 'fig4.17' && (
              <FullDatapathSvg
                caption="圖 4.17 含有控制單元的簡單數據通道（課本 p.289）"
                wireTones={getLayerWires('all')}
              />
            )}
            {evolutionId === 'fig4.24' && <Fig424JumpSvg highlightJump={true} />}
          </DatapathCanvas>
        </div>
      )}

      {subTab === 'tables' && (
        <div className="tables-grid">
          <Fig416Table />
          <Fig418Table />
          <Fig422Table />
          <Alu4BitCodeTable />
          <Fig412Table />
          <Fig413Table />
          <Fig414FormatsTable />
          <div className="tb-table-card">
            <div className="tb-table-head">
              <h4>課本圖表重繪核對與待確認清單</h4>
              <span className="tb-ref">《計算機組織與設計》第 4 章 p.266–297</span>
            </div>
            <ul className="bullet-list">
              {TEXTBOOK_VERIFICATION_NOTES.map((n) => (
                <li key={n.ref}>
                  <strong>{n.ref}：</strong>
                  {n.detail}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
