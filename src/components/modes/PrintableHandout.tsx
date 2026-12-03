import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { DEFAULT_INSTRUCTIONS } from '../../data/instructionsData';
import { TEXTBOOK_VERIFICATION_NOTES } from '../../data/textbookTables';
import { SIMULATION_LIMITATIONS, simulateSingleCycle } from '../../engine/simulator';
import {
  InteractiveAluSrcLabSvg,
  InteractiveBranchAndSvg,
  Layer1GoalSvg,
  Layer2DataFlowSvg,
} from '../beginner/BeginnerVisuals';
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

type HandoutEdition = 'beginner-visual' | 'complete-textbook' | 'exam-quick';

type HandoutSectionId =
  | 'prereq-summary'
  | 'beginner-examples'
  | 'beginner-causality'
  | 'basic-arch'
  | 'full-datapath'
  | 'path-add'
  | 'path-lw'
  | 'path-sw'
  | 'path-beq'
  | 'tbl-fig416'
  | 'tbl-fig418'
  | 'tbl-alu'
  | 'tbl-formats'
  | 'tbl-truth'
  | 'fig-jump';

const HANDOUT_SECTIONS: { id: HandoutSectionId; label: string; ref: string }[] = [
  { id: 'prereq-summary', label: '零基礎先備知識重點（暫存器、記憶體、PC、ALU、MUX）', ref: '零基礎圖解' },
  { id: 'beginner-examples', label: '四種指令具體數值與局部資料流圖', ref: '零基礎圖解' },
  { id: 'beginner-causality', label: '控制訊號因果圖解（ALUSrc 與 Branch AND Gate）', ref: '零基礎圖解' },
  { id: 'basic-arch', label: 'CPU 基本架構演進（圖 4.2 / 4.11 / 4.15）', ref: 'p.270, 282, 287' },
  { id: 'full-datapath', label: '完整單週期資料通道（圖 4.17）', ref: 'p.289' },
  { id: 'path-add', label: 'add 獨立執行路徑（圖 4.19）', ref: 'p.290' },
  { id: 'path-lw', label: 'lw 獨立執行路徑（圖 4.20）', ref: 'p.291' },
  { id: 'path-sw', label: 'sw 獨立執行路徑（補充圖 S1）', ref: '依圖 4.17 補繪' },
  { id: 'path-beq', label: 'beq 獨立執行路徑（圖 4.21＋分支位址公式）', ref: 'p.292' },
  { id: 'tbl-fig416', label: '控制訊號功能對照表（圖 4.16）', ref: 'p.288' },
  { id: 'tbl-fig418', label: '四種指令控制訊號總表（圖 4.18）', ref: 'p.290' },
  { id: 'tbl-alu', label: 'ALUOp 與 ALU Control 對照表（p.283 / 圖 4.12 / 4.13）', ref: 'p.283–285' },
  { id: 'tbl-formats', label: 'R、I、J 型指令欄位（圖 4.14 / 4.23）', ref: 'p.286, 294' },
  { id: 'tbl-truth', label: '控制單元真值表（圖 4.22）', ref: 'p.293' },
  { id: 'fig-jump', label: '包含 Jump 的完整資料通道（圖 4.24）', ref: 'p.295' },
];

const EDITION_PRESETS: Record<HandoutEdition, HandoutSectionId[]> = {
  'beginner-visual': [
    'prereq-summary',
    'beginner-examples',
    'beginner-causality',
    'tbl-fig418',
  ],
  'complete-textbook': [
    'basic-arch',
    'full-datapath',
    'path-add',
    'path-lw',
    'path-sw',
    'path-beq',
    'tbl-fig416',
    'tbl-fig418',
    'tbl-alu',
    'tbl-formats',
    'tbl-truth',
    'fig-jump',
  ],
  'exam-quick': [
    'path-add',
    'path-lw',
    'path-sw',
    'path-beq',
    'tbl-fig416',
    'tbl-fig418',
    'tbl-alu',
    'tbl-formats',
    'tbl-truth',
    'fig-jump',
  ],
};

const EDITION_TITLES: Record<HandoutEdition, string> = {
  'beginner-visual': 'A. 零基礎圖解講義',
  'complete-textbook': 'B. 完整課本圖表講義',
  'exam-quick': 'C. 期末考速查講義',
};

export const PrintableHandout: React.FC = () => {
  const [edition, setEdition] = useState<HandoutEdition>('exam-quick');
  const [selected, setSelected] = useState<HandoutSectionId[]>(
    EDITION_PRESETS['exam-quick']
  );
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [bwPrint, setBwPrint] = useState<boolean>(false);
  const [showLiveValues, setShowLiveValues] = useState<boolean>(true);

  const simAdd = useMemo(() => simulateSingleCycle(DEFAULT_INSTRUCTIONS.add), []);
  const simLw = useMemo(() => simulateSingleCycle(DEFAULT_INSTRUCTIONS.lw), []);
  const simSw = useMemo(() => simulateSingleCycle(DEFAULT_INSTRUCTIONS.sw), []);
  const simBeq = useMemo(() => simulateSingleCycle(DEFAULT_INSTRUCTIONS.beq), []);

  const toggleSection = (id: HandoutSectionId) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const applyEdition = (ed: HandoutEdition) => {
    setEdition(ed);
    setSelected(EDITION_PRESETS[ed]);
  };

  const exportSingleSvg = (containerId: string, filename: string) => {
    const svg = document.querySelector(`#${containerId} svg`) as SVGSVGElement | null;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = `
      :root {
        --svg-bg: #ffffff; --svg-ink: #000000; --svg-muted: #333333;
        --svg-box-fill: #ffffff; --svg-box-stroke: #000000;
        --svg-ctrl-fill: #f8fafc; --svg-ctrl-stroke: #000000; --svg-ctrl-text: #000000;
        --svg-mux-fill: #f1f5f9;
        --wire-data: #2563eb; --wire-control: #ea580c; --wire-writeback: #16a34a;
        --wire-pc: #7c3aed; --wire-error: #dc2626; --wire-inactive: #94a3b8;
        --wire-ctrl-inactive: #94a3b8;
      }
      .dp-box { fill: var(--svg-box-fill); stroke: var(--svg-box-stroke); stroke-width: 1.9; }
      .dp-ctrl-box { fill: var(--svg-ctrl-fill); stroke: var(--svg-ctrl-stroke); stroke-width: 1.9; }
      .dp-mux { fill: var(--svg-mux-fill); stroke: var(--svg-box-stroke); stroke-width: 1.9; }
      .dp-title { fill: var(--svg-ink); font-family: "Noto Sans TC", sans-serif; }
      .dp-sub, .dp-port { fill: var(--svg-muted); font-family: "IBM Plex Mono", "Noto Sans TC", sans-serif; }
      .dp-ctrl-title, .dp-ctrl-sub { fill: var(--svg-ctrl-text); font-family: "Noto Sans TC", sans-serif; }
      .dp-comp-dim { opacity: 0.45; }
    `;
    clone.insertBefore(style, clone.firstChild);
    const data = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([data], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const has = (id: HandoutSectionId) => selected.includes(id);

  return (
    <div className={`handout-root ${bwPrint ? 'is-bw-preview' : ''} orient-${orientation}`}>
      <style>{`@media print { @page { size: A4 ${orientation}; margin: 10mm; } }`}</style>

      {/* Non-printed Configuration Bar */}
      <section className="handout-controls no-print">
        <div className="handout-controls-top">
          <div>
            <h2>期末考可列印講義生成器（三種版本）</h2>
            <p className="muted small">
              所有電路圖皆為 SVG 向量格式；列印時自動切換為高對比白底並隱藏所有網頁按鈕。大型電路圖優先採用 A4 橫式獨立成頁。
            </p>
          </div>
          <button
            type="button"
            className="btn-primary btn-print-main"
            onClick={() => window.print()}
          >
            <Printer size={17} /> 列印／另存 PDF（已選 {selected.length} 項）
          </button>
        </div>

        <div className="handout-options-row">
          <div className="option-group">
            <span className="option-label">講義版本：</span>
            {(['beginner-visual', 'complete-textbook', 'exam-quick'] as HandoutEdition[]).map((ed) => (
              <button
                key={ed}
                type="button"
                className={`seg-btn ${edition === ed ? 'is-active' : ''}`}
                onClick={() => applyEdition(ed)}
              >
                {EDITION_TITLES[ed]}
              </button>
            ))}
          </div>

          <div className="option-group">
            <span className="option-label">紙張方向：</span>
            <button
              type="button"
              className={`seg-btn ${orientation === 'landscape' ? 'is-active' : ''}`}
              onClick={() => setOrientation('landscape')}
            >
              A4 橫式（推薦）
            </button>
            <button
              type="button"
              className={`seg-btn ${orientation === 'portrait' ? 'is-active' : ''}`}
              onClick={() => setOrientation('portrait')}
            >
              A4 直式
            </button>
          </div>

          <div className="option-group">
            <span className="option-label">色彩模式：</span>
            <button
              type="button"
              className={`seg-btn ${!bwPrint ? 'is-active' : ''}`}
              onClick={() => setBwPrint(false)}
            >
              彩色列印
            </button>
            <button
              type="button"
              className={`seg-btn ${bwPrint ? 'is-active' : ''}`}
              onClick={() => setBwPrint(true)}
            >
              高對比黑白（線型區分）
            </button>
          </div>

          <label className="inline-check">
            <input
              type="checkbox"
              checked={showLiveValues}
              onChange={(e) => setShowLiveValues(e.target.checked)}
            />
            <span>電路圖顯示範例數值</span>
          </label>
        </div>

        <div className="handout-checklist">
          {HANDOUT_SECTIONS.map((s) => (
            <label key={s.id} className="handout-check-item">
              <input
                type="checkbox"
                checked={has(s.id)}
                onChange={() => toggleSection(s.id)}
              />
              <span>
                {s.label} <small className="muted">({s.ref})</small>
              </span>
            </label>
          ))}
        </div>
      </section>

      {/* ================================================================
          PRINTABLE DOCUMENT SHEET CONTAINER
          ================================================================ */}
      <div className="print-document">
        <header className="print-doc-header">
          <div>
            <h1>MIPS 單週期 CPU 資料通道與控制訊號 — {EDITION_TITLES[edition]}</h1>
            <p>
              依據：《計算機組織與設計》第 4 章（課本 p.266–297）｜核心指令：add、lw、sw、beq｜模式：
              {bwPrint ? '高對比黑白（線型區分）' : '彩色'}
            </p>
          </div>
          <div className="print-line-legend">
            <span><strong>粗實線</strong>：有效資料／寫回通道</span>
            <span><strong>虛線 (---)</strong>：啟用之控制訊號線</span>
            <span><strong>點劃線 (-·-)</strong>：PC 更新／分支路徑</span>
            <span><strong>細點線 (···)</strong>：未使用路徑</span>
          </div>
        </header>

        {/* Edition A Section 1: Zero-Beginner Prerequisites Summary */}
        {has('prereq-summary') && (
          <section className="print-sheet print-tables-sheet">
            <h2>零基礎先備知識核心對照</h2>
            <table className="tb-table">
              <thead>
                <tr>
                  <th style={{ width: '20%' }}>概念／元件</th>
                  <th style={{ width: '40%' }}>用途與核心觀念</th>
                  <th style={{ width: '40%' }}>期末考常考區分點</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="bold">暫存器 vs 記憶體</td>
                  <td>暫存器為 CPU 內部 32 個高速儲存格（如 $s1, $t0）；記憶體為外部大容量倉庫。</td>
                  <td>暫存器名稱／記憶體位址只是「門牌」，格子裡的值才是「資料」；暫存器也能存記憶體基底位址（如 $s1=1000）。</td>
                </tr>
                <tr>
                  <td className="bold">PC (Program Counter)</td>
                  <td>保存目前正在執行的指令位址，每週期自動更新為下一條指令位址。</td>
                  <td>每條 MIPS 指令佔 32 bits = 4 bytes，故循序執行下一條必為 PC + 4。</td>
                </tr>
                <tr>
                  <td className="bold">ALU</td>
                  <td>雙輸入、單結果的運算引擎，依 4 位元控制碼執行 ADD/SUB/AND/OR/SLT。</td>
                  <td>lw/sw 用 ALU 算「記憶體位址」；beq 用 ALU 做「減法」並由 Zero 旗標判相等。</td>
                </tr>
                <tr>
                  <td className="bold">MUX (Multiplexer)</td>
                  <td>二對一資料選擇器，依控制線 0 或 1 擇一導通，避免兩條輸入線衝突。</td>
                  <td>注意課本腳位：MemtoReg MUX 與圖 4.24 Jump MUX 皆為「上方 1、下方 0」。</td>
                </tr>
                <tr>
                  <td className="bold">資料線 vs 控制線</td>
                  <td>資料線（實線）搬運運算數值與位址；控制線（虛線）指揮硬體怎麼運作。</td>
                  <td>必須區分：ALUOp (2b, Control 輸出)、ALU Control (4b, ALU Control 輸出)、Zero (ALU 輸出)、PCSrc (AND Gate 輸出)。</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}

        {/* Edition A Section 2: Beginner Concrete Examples & Local Dataflows */}
        {has('beginner-examples') && (
          <>
            <section className="print-sheet">
              <h2>四種指令具體數值與局部資料流（add 與 lw）</h2>
              <Layer1GoalSvg sim={simAdd} />
              <div className="mt-2">
                <Layer2DataFlowSvg sim={simLw} />
              </div>
            </section>
            <section className="print-sheet">
              <h2>四種指令具體數值與局部資料流（sw 與 beq）</h2>
              <Layer2DataFlowSvg sim={simSw} />
              <div className="mt-2">
                <Layer2DataFlowSvg sim={simBeq} />
              </div>
            </section>
          </>
        )}

        {/* Edition A Section 3: Control Signal Causality Diagrams */}
        {has('beginner-causality') && (
          <section className="print-sheet">
            <h2>控制訊號因果圖解：ALUSrc（lw）與 Branch AND Gate（beq）</h2>
            <InteractiveAluSrcLabSvg
              sim={simLw}
              choice={1}
              revealSignalName={true}
              showControlOrigin={true}
            />
            <div className="mt-2">
              <InteractiveBranchAndSvg sim={simBeq} branchBit={1} />
            </div>
          </section>
        )}

        {/* Basic Architecture Evolution */}
        {has('basic-arch') && (
          <>
            <section className="print-sheet" id="print-fig42">
              <div className="print-sheet-head">
                <h2>圖 4.2 基本 CPU 資料通道（課本 p.270）</h2>
                <button
                  type="button"
                  className="btn-ghost no-print"
                  onClick={() => exportSingleSvg('print-fig42', 'fig-4.2-basic-datapath.svg')}
                >
                  <Download size={14} /> 匯出 SVG
                </button>
              </div>
              <Fig42BasicSvg bwMode={bwPrint} />
            </section>

            <section className="print-sheet" id="print-fig411">
              <div className="print-sheet-head">
                <h2>圖 4.11 整合式資料通道（加入 Sign-extend 與 Shift left 2；課本 p.282）</h2>
                <button
                  type="button"
                  className="btn-ghost no-print"
                  onClick={() => exportSingleSvg('print-fig411', 'fig-4.11-integrated-datapath.svg')}
                >
                  <Download size={14} /> 匯出 SVG
                </button>
              </div>
              <Fig411IntegratedSvg bwMode={bwPrint} />
            </section>

            <section className="print-sheet" id="print-fig415">
              <div className="print-sheet-head">
                <h2>圖 4.15 加入選擇器與 ALU Control 之資料通道（課本 p.287）</h2>
                <button
                  type="button"
                  className="btn-ghost no-print"
                  onClick={() => exportSingleSvg('print-fig415', 'fig-4.15-mux-datapath.svg')}
                >
                  <Download size={14} /> 匯出 SVG
                </button>
              </div>
              <Fig415MuxSvg bwMode={bwPrint} />
            </section>
          </>
        )}

        {/* Full Single-Cycle Datapath Fig 4.17 */}
        {has('full-datapath') && (
          <section className="print-sheet" id="print-fig417">
            <div className="print-sheet-head">
              <h2>完整單週期 MIPS 資料通道與主控制單元（圖 4.17，課本 p.289）</h2>
              <button
                type="button"
                className="btn-ghost no-print"
                onClick={() => exportSingleSvg('print-fig417', 'fig-4.17-full-datapath.svg')}
              >
                <Download size={14} /> 匯出 SVG
              </button>
            </div>
            <FullDatapathSvg
              bwMode={bwPrint}
              caption="圖 4.17 含有控制單元的簡單數據通道（MUX 腳位：RegDst 0=rt/1=rd、ALUSrc 0=RD2/1=SignExt、MemtoReg 上1=Mem/下0=ALU、PCSrc 0=PC+4/1=Branch；p.289）"
              wireTones={{
                'pc-to-imem': 'pc',
                'pc-to-add4': 'pc',
                'const4-to-add4': 'pc',
                'add4-to-muxpc': 'pc',
                'add4-to-addbr': 'pc',
                'addbr-to-muxpc': 'pc',
                'muxpc-to-pc': 'pc',
                'imem-bus': 'data',
                'inst-31-26': 'control',
                'inst-25-21': 'data',
                'inst-20-16-reg': 'data',
                'inst-20-16-mux': 'data',
                'inst-15-11-mux': 'data',
                'muxregdst-to-reg': 'data',
                'inst-15-0': 'data',
                'inst-5-0': 'control',
                'rd1-to-alu': 'data',
                'rd2-to-muxalu': 'data',
                'rd2-to-dmem': 'data',
                'sext-to-muxalu': 'data',
                'sext-to-sl2': 'pc',
                'sl2-to-addbr': 'pc',
                'muxalu-to-alu': 'data',
                'alu-to-dmem': 'data',
                'alu-to-muxmem': 'writeback',
                'dmem-to-muxmem': 'writeback',
                'muxmem-to-reg': 'writeback',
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
              }}
            />
          </section>
        )}

        {/* add Independent Path */}
        {has('path-add') && (
          <section className="print-sheet" id="print-add">
            <div className="print-sheet-head">
              <h2>R 型指令執行路徑：add $s2, $s1, $s0（圖 4.19，課本 p.290）</h2>
              <button
                type="button"
                className="btn-ghost no-print"
                onClick={() => exportSingleSvg('print-add', 'fig-4.19-add-datapath.svg')}
              >
                <Download size={14} /> 匯出 SVG
              </button>
            </div>
            <FullDatapathSvg
              bwMode={bwPrint}
              caption="圖 4.19 R 型指令運作路徑（RegDst=1, ALUSrc=0, MemtoReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=10 → ALU Control=0010；p.290）"
              wireTones={simAdd.wireTones}
              wireLabels={simAdd.wireLabels}
              showValues={showLiveValues}
              activeComponents={simAdd.activeComponents}
              muxSelections={{ RegDst: 1, ALUSrc: 0, MemtoReg: 0, PCSrc: 0 }}
            />
            <div className="print-note-bar">
              <strong>重點：</strong>
              $s1=10, $s0=20 → ALU 計算 10+20=30 → RegDst=1 選 rd($s2)、MemtoReg=0 選 ALU 結果、RegWrite=1 寫回 $s2=30；Next PC = 1004。
            </div>
          </section>
        )}

        {/* lw Independent Path */}
        {has('path-lw') && (
          <section className="print-sheet" id="print-lw">
            <div className="print-sheet-head">
              <h2>載入指令執行路徑：lw $t0, 8($s1)（圖 4.20，課本 p.291）</h2>
              <button
                type="button"
                className="btn-ghost no-print"
                onClick={() => exportSingleSvg('print-lw', 'fig-4.20-lw-datapath.svg')}
              >
                <Download size={14} /> 匯出 SVG
              </button>
            </div>
            <FullDatapathSvg
              bwMode={bwPrint}
              caption="圖 4.20 lw 指令運作路徑（RegDst=0, ALUSrc=1, MemtoReg=1, RegWrite=1, MemRead=1, MemWrite=0, Branch=0, ALUOp=00 → ALU Control=0010；p.291）"
              wireTones={simLw.wireTones}
              wireLabels={simLw.wireLabels}
              showValues={showLiveValues}
              activeComponents={simLw.activeComponents}
              muxSelections={{ RegDst: 0, ALUSrc: 1, MemtoReg: 1, PCSrc: 0 }}
            />
            <div className="print-note-bar">
              <strong>重點：</strong>
              $s1(1000) + SignExt(8) → ALU 算出位址 1008（非資料！）→ MemRead=1 讀出 Memory[1008]=99 → MemtoReg=1、RegDst=0 選 rt($t0)、RegWrite=1 寫入 $t0=99。
            </div>
          </section>
        )}

        {/* sw Independent Path (Supplement S1) */}
        {has('path-sw') && (
          <section className="print-sheet" id="print-sw">
            <div className="print-sheet-head">
              <h2>儲存指令獨立執行路徑：sw $t0, 8($s1)（補充圖 S1，依課本圖 4.17 繪製）</h2>
              <button
                type="button"
                className="btn-ghost no-print"
                onClick={() => exportSingleSvg('print-sw', 'supplement-s1-sw-datapath.svg')}
              >
                <Download size={14} /> 匯出 SVG
              </button>
            </div>
            <FullDatapathSvg
              bwMode={bwPrint}
              caption="補充圖 S1：sw 儲存字組指令獨立執行路徑（非課本原編號；RegDst=X, ALUSrc=1, MemtoReg=X, RegWrite=0, MemRead=0, MemWrite=1, Branch=0, ALUOp=00）"
              wireTones={simSw.wireTones}
              wireLabels={simSw.wireLabels}
              showValues={showLiveValues}
              activeComponents={simSw.activeComponents}
              muxSelections={{ ALUSrc: 1, PCSrc: 0 }}
            />
            <div className="print-note-bar">
              <strong>重點：</strong>
              ALUSrc=1 算位址 1008；Read data 2 ($t0=99) 繞過 ALUSrc MUX 直達 Data Memory Write data；MemWrite=1 寫入 Memory[1008]=99；因 RegWrite=0，RegDst 與 MemtoReg 為 X。
            </div>
          </section>
        )}

        {/* beq Independent Path */}
        {has('path-beq') && (
          <section className="print-sheet" id="print-beq">
            <div className="print-sheet-head">
              <h2>相等分支執行路徑：beq $s1, $s2, 3（圖 4.21，課本 p.292）</h2>
              <button
                type="button"
                className="btn-ghost no-print"
                onClick={() => exportSingleSvg('print-beq', 'fig-4.21-beq-datapath.svg')}
              >
                <Download size={14} /> 匯出 SVG
              </button>
            </div>
            <FullDatapathSvg
              bwMode={bwPrint}
              caption="圖 4.21 beq 指令運作路徑（RegDst=X, ALUSrc=0, MemtoReg=X, RegWrite=0, MemRead=0, MemWrite=0, Branch=1, ALUOp=01 → SUB 0110；p.292）"
              wireTones={simBeq.wireTones}
              wireLabels={simBeq.wireLabels}
              showValues={showLiveValues}
              activeComponents={simBeq.activeComponents}
              muxSelections={{ ALUSrc: 0, PCSrc: 1 }}
            />
            <div className="print-note-bar">
              <strong>分支位址公式：</strong>
              Branch Target = (PC + 4) + (SignExt(offset) × 4)。相等時 Zero=1 → PCSrc = Branch AND Zero = 1 → Next PC = 1004 + (3 × 4) = 1016；不相等時 Zero=0 → PCSrc=0 → Next PC = 1004；負數位移（如 -2）→ 1004 + (-8) = 996。
            </div>
          </section>
        )}

        {/* Control Signal Tables */}
        {(has('tbl-fig416') || has('tbl-fig418')) && (
          <section className="print-sheet print-tables-sheet">
            {has('tbl-fig418') && <Fig418Table />}
            {has('tbl-fig416') && <Fig416Table />}
          </section>
        )}

        {has('tbl-alu') && (
          <section className="print-sheet print-tables-sheet">
            <Alu4BitCodeTable />
            <Fig412Table />
            <Fig413Table />
          </section>
        )}

        {(has('tbl-formats') || has('tbl-truth')) && (
          <section className="print-sheet print-tables-sheet">
            {has('tbl-formats') && <Fig414FormatsTable />}
            {has('tbl-truth') && <Fig422Table />}
          </section>
        )}

        {/* Fig 4.24 Jump */}
        {has('fig-jump') && (
          <section className="print-sheet" id="print-fig424">
            <div className="print-sheet-head">
              <h2>包含 Jump 的完整資料通道（圖 4.24，課本 p.295）</h2>
              <button
                type="button"
                className="btn-ghost no-print"
                onClick={() => exportSingleSvg('print-fig424', 'fig-4.24-jump-datapath.svg')}
              >
                <Download size={14} /> 匯出 SVG
              </button>
            </div>
            <Fig424JumpSvg bwMode={bwPrint} highlightJump={true} />
            <div className="print-note-bar">
              <strong>Jump 跳躍位址計算（p.294–295）：</strong>
              Jump address[31–0] = PC+4[31–28]（4 位元）串接 Instruction[25–0] 左移 2 位元（28 位元，最低 2 位補 00）。Jump MUX 上方 1＝Jump address、下方 0＝PCSrc MUX 輸出。
            </div>
          </section>
        )}

        {/* Complete edition verification notes */}
        {edition === 'complete-textbook' && (
          <section className="print-sheet print-tables-sheet">
            <div className="tb-table-card">
              <div className="tb-table-head">
                <h4>課本圖表核對備註與模擬器範圍</h4>
                <span className="tb-ref">《計算機組織與設計》第 4 章 p.266–297</span>
              </div>
              <ul className="bullet-list">
                {TEXTBOOK_VERIFICATION_NOTES.map((n) => (
                  <li key={n.ref}>
                    <strong>{n.ref}：</strong>
                    {n.detail}
                  </li>
                ))}
                {SIMULATION_LIMITATIONS.map((lim, i) => (
                  <li key={i}>{lim}</li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
