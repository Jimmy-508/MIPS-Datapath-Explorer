import React, { useState } from 'react';
import { ArrowRight, HelpCircle, RotateCcw } from 'lucide-react';
import { ScrollableNav } from '../common/ScrollableNav';

interface PrerequisiteCourseProps {
  onFinishToInstructions: () => void;
}

const LESSONS = [
  {
    id: 1,
    short: '1. CPU 做什麼',
    question: 'CPU 執行一條指令時，到底在做哪四件事？',
    takeaway: '先別管複雜電路：任何計算都離不開「拿指令 → 找資料 → 算結果 → 存結果」這四個動作。',
    helpTitle: '用日常算帳來比喻這四步',
    helpDiagram: '「把 A 和 B 加起來存到 C」→ ① 看題目（取得指令）→ ② 查 A=10、B=20（找到資料）→ ③ 算 10+20=30（處理資料）→ ④ 寫進 C=30（儲存結果）。',
  },
  {
    id: 2,
    short: '2. 指令 vs 資料',
    question: '「指令」和「資料」有什麼不同？為什麼要分開放？',
    takeaway: '指令是「要做什麼動作的命令」，資料是「要被計算的數字」。本章單週期 CPU 把兩者分開放，才能在同一瞬間一邊讀指令、一邊讀寫資料。',
    helpTitle: '食譜 vs 食材',
    helpDiagram: '「指令記憶體」像只讀不改的食譜（寫著：把兩數相加）；「資料儲存空間」像擺放食材的桌面（放著 10 和 20）。',
  },
  {
    id: 3,
    short: '3. 暫存器 vs 記憶體',
    question: '暫存器與記憶體有什麼不同？「位址」跟「資料」怎麼分？',
    takeaway: '暫存器在 CPU 內部、數量少（32 個）但極快；記憶體容量大但較慢。最重要的是：「編號／位址」只是門牌，「裡面的數值」才是資料！',
    helpTitle: '最容易搞混的考點：暫存器也能存「門牌號碼」',
    helpDiagram: '$s1 裡面存的 1000 可以是一般數字，也可以是記憶體的「門牌位址 1000」，透過這個門牌才能找到住著 99 的房間（位址 1008）。',
  },
  {
    id: 4,
    short: '4. PC 是什麼',
    question: 'CPU 怎麼知道「現在要執行哪一條指令」？為什麼每次加 4？',
    takeaway: '程式計數器（PC）專門記住目前指令的位址。因為每條 MIPS 指令佔 32 位元 = 4 個位元組（bytes），下一條連續指令就在 PC + 4。',
    helpTitle: '為什麼不是 PC + 1？',
    helpDiagram: '記憶體是以「1 byte（8 位元）」為單位編門牌的。一條 32-bit 指令橫跨 4 個門牌（1000、1001、1002、1003），所以下一條從 1004 開始！',
  },
  {
    id: 5,
    short: '5. ALU 是什麼',
    question: '誰負責把兩個數字加減或做邏輯運算？',
    takeaway: '算術邏輯單元（ALU）接收兩個 32 位元數字，依照指定動作算出結果。只要切換動作設定，同一顆硬體就能做加法、減法、AND 或 OR。',
    helpTitle: '課本為什麼把 ALU 畫成左邊凹一塊的梯形？',
    helpDiagram: '那是數位邏輯慣用的工程符號，代表「兩個輸入匯聚成一個主要輸出」；點擊圖中按鈕即可對照概念方塊與課本符號。',
  },
  {
    id: 6,
    short: '6. MUX 為什麼存在',
    question: '同一個輸入孔有兩種資料來源，怎麼辦？',
    takeaway: '數位電路不能把兩條資料線直接黏在一起（會短路衝突），必須放一個「二選一開關」依 0 或 1 挑一條通過——它就叫做多工器（MUX）。',
    helpTitle: '鐵路轉轍器的概念',
    helpDiagram: '當開關切到 0，只有上面軌道的數字（20）能通過；切到 1，則改成下面軌道的數字（8）通過。',
  },
  {
    id: 7,
    short: '7. 資料 vs 控制訊號',
    question: '藍色「資料線」與橘色「控制線」有什麼不同？',
    takeaway: '資料線搬運的是「要算的數字（如 20、8）」；控制線負責「指揮硬體怎麼做」——它不只是開或關，更常用來決定要選哪一條輸入或要做哪種運算！',
    helpTitle: '分辨資料線與控制線的黃金法則',
    helpDiagram: '問自己：這條線傳的是「被處理的數值」還是「指揮元件的命令」？20 與 8 是資料；選擇 0/1 與指定「加/減」則是控制訊號。',
  },
];

export const PrerequisiteCourse: React.FC<PrerequisiteCourseProps> = ({
  onFinishToInstructions,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  // Interactive states for each of the 7 lessons
  const [l1Stage, setL1Stage] = useState<number>(3);
  const [l3Mode, setL3Mode] = useState<'value' | 'address'>('address');
  const [l4Pc, setL4Pc] = useState<number>(1000);
  const [l5Op, setL5Op] = useState<'add' | 'sub' | 'and' | 'or'>('add');
  const [l5SymbolMode, setL5SymbolMode] = useState<'concept' | 'symbol'>('concept');
  const [l6Sel, setL6Sel] = useState<0 | 1>(1);
  const [l7Sel, setL7Sel] = useState<0 | 1>(0);
  const [l7AluOp, setL7AluOp] = useState<'add' | 'sub'>('add');

  const lesson = LESSONS[stepIdx];

  const goStep = (next: number) => {
    setShowHelp(false);
    setStepIdx(Math.max(0, Math.min(LESSONS.length - 1, next)));
  };

  const l5Result =
    l5Op === 'add' ? 10 + 20 : l5Op === 'sub' ? 10 - 20 : l5Op === 'and' ? 10 & 20 : 10 | 20;
  const l5OpLabel =
    l5Op === 'add' ? '加法 (+)' : l5Op === 'sub' ? '減法 (−)' : l5Op === 'and' ? 'AND (&)' : 'OR (|)';

  const l7InputB = l7Sel === 0 ? 20 : 8;
  const l7Output = l7AluOp === 'add' ? 1000 + l7InputB : 1000 - l7InputB;

  return (
    <div className="beginner-stage">
      {/* Single-Row Horizontal Scrollable Lesson Stepper */}
      <ScrollableNav
        ariaLabel="先備知識學習步驟"
        activeKey={stepIdx}
        className="steps-scroll-wrap"
        listClassName="prereq-pills"
        fadeSurface="page"
      >
        {LESSONS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={idx === stepIdx}
            className={`prereq-pill ${idx === stepIdx ? 'is-active' : ''} ${
              idx < stepIdx ? 'is-done' : ''
            }`}
            onClick={() => goStep(idx)}
          >
            {item.short}
          </button>
        ))}
      </ScrollableNav>

      {/* Main Single-Focus Learning Card */}
      <article className="focus-card">
        <div className="focus-meta-row">
          <span className="layer-pill">先備知識 {stepIdx + 1} / {LESSONS.length}</span>
          <button
            type="button"
            className="btn-link"
            onClick={onFinishToInstructions}
          >
            我已具備基礎，直接進入四種指令課程 →
          </button>
        </div>

        <h2 className="focus-question">{lesson.question}</h2>

        {/* Visual Stage per Lesson */}
        <div className="visual-stage">
          {stepIdx === 0 && (
            <div className="visual-inner">
              <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="CPU 四大步驟流程圖">
                <defs>
                  <marker id="c-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
                  </marker>
                </defs>
                {[
                  { x: 24, num: '01', title: '取得指令', main: 'add', sub: '讀出「相加」命令', active: l1Stage >= 0, tone: '#7c3aed', bg: '#f5f3ff' },
                  { x: 260, num: '02', title: '找到資料', main: '10, 20', sub: '取出兩個待算數字', active: l1Stage >= 1, tone: '#2563eb', bg: '#eff6ff' },
                  { x: 496, num: '03', title: '處理資料', main: '10 + 20', sub: '算出結果 30', active: l1Stage >= 2, tone: '#2563eb', bg: '#eff6ff' },
                  { x: 732, num: '04', title: '儲存結果', main: '30', sub: '寫回指定位置', active: l1Stage >= 3, tone: '#16a34a', bg: '#f0fdf4' },
                ].map((box, i) => (
                  <g
                    key={box.num}
                    style={{ cursor: 'pointer', opacity: box.active ? 1 : 0.35 }}
                    onClick={() => setL1Stage(i)}
                  >
                    <rect
                      x={box.x}
                      y={34}
                      width={204}
                      height={208}
                      rx={18}
                      fill={box.active ? box.bg : 'var(--bg-subtle)'}
                      stroke={box.active ? box.tone : 'var(--border)'}
                      strokeWidth={2.5}
                    />
                    <text x={box.x + 20} y={66} fontSize={15} fontWeight={700} fill={box.tone} fontFamily="IBM Plex Mono, monospace">
                      STEP {box.num}
                    </text>
                    <text x={box.x + 20} y={98} fontSize={22} fontWeight={700} fill="var(--text-main)">
                      {box.title}
                    </text>
                    <text x={box.x + 102} y={162} textAnchor="middle" fontSize={34} fontWeight={700} fill={box.tone} fontFamily="IBM Plex Mono, monospace">
                      {box.main}
                    </text>
                    <text x={box.x + 102} y={214} textAnchor="middle" fontSize={15} fill="var(--text-secondary)">
                      {box.sub}
                    </text>
                    {i < 3 && (
                      <line
                        x1={box.x + 208}
                        y1={138}
                        x2={box.x + 232}
                        y2={138}
                        stroke={l1Stage > i ? '#2563eb' : '#cbd5e1'}
                        strokeWidth={3.5}
                        markerEnd="url(#c-arr-blue)"
                      />
                    )}
                  </g>
                ))}
              </svg>
              <div className="stage-inline-controls">
                {['1. 取得指令', '2. 找到資料', '3. 處理資料', '4. 儲存結果'].map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    className={`stage-chip ${l1Stage === idx ? 'is-active' : ''}`}
                    onClick={() => setL1Stage(idx)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {stepIdx === 1 && (
            <svg viewBox="0 0 960 300" className="concept-svg" role="img" aria-label="指令與資料的差異">
              <defs>
                <marker id="c2-arr-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 0 1 L 9 5 L 0 9 z" fill="#7c3aed" />
                </marker>
                <marker id="c2-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
                </marker>
              </defs>
              {/* Left: Instruction */}
              <rect x={36} y={32} width={340} height={236} rx={20} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={2.5} />
              <text x={64} y={72} fontSize={16} fontWeight={700} fill="#7c3aed">指令儲存空間（Instruction Memory）</text>
              <text x={64} y={108} fontSize={24} fontWeight={700} fill="var(--text-main)">告訴 CPU「要做什麼」</text>
              <rect x={64} y={132} width={284} height={64} rx={12} fill="#ffffff" stroke="#c4b5fd" strokeWidth={2} />
              <text x={206} y={172} textAnchor="middle" fontSize={22} fontWeight={700} fill="#5b21b6" fontFamily="IBM Plex Mono, monospace">
                將兩個數字相加
              </text>
              <text x={64} y={232} fontSize={16} fill="var(--text-secondary)">執行程式期間只讀取，不會修改</text>

              {/* Center CPU */}
              <rect x={426} y={84} width={108} height={132} rx={18} fill="var(--bg-surface)" stroke="var(--text-main)" strokeWidth={2.5} />
              <text x={480} y={145} textAnchor="middle" fontSize={24} fontWeight={700} fill="var(--text-main)">CPU</text>
              <text x={480} y={176} textAnchor="middle" fontSize={15} fill="var(--text-muted)">同時讀取</text>

              <line x1={376} y1={150} x2={420} y2={150} stroke="#7c3aed" strokeWidth={3.5} markerEnd="url(#c2-arr-p)" />
              <line x1={584} y1={150} x2={540} y2={150} stroke="#2563eb" strokeWidth={3.5} markerEnd="url(#c2-arr-b)" />

              {/* Right: Data */}
              <rect x={584} y={32} width={340} height={236} rx={20} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.5} />
              <text x={612} y={72} fontSize={16} fontWeight={700} fill="#2563eb">資料儲存空間（暫存器／資料記憶體）</text>
              <text x={612} y={108} fontSize={24} fontWeight={700} fill="var(--text-main)">存放「要被運算的數字」</text>
              <rect x={612} y={132} width={132} height={64} rx={12} fill="#ffffff" stroke="#93c5fd" strokeWidth={2} />
              <text x={678} y={175} textAnchor="middle" fontSize={32} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">10</text>
              <rect x={762} y={132} width={132} height={64} rx={12} fill="#ffffff" stroke="#93c5fd" strokeWidth={2} />
              <text x={828} y={175} textAnchor="middle" fontSize={32} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">20</text>
              <text x={612} y={232} fontSize={16} fill="var(--text-secondary)">會隨著指令執行不斷被讀取與更新</text>
            </svg>
          )}

          {stepIdx === 2 && (
            <div className="visual-inner">
              <svg viewBox="0 0 960 310" className="concept-svg" role="img" aria-label="暫存器與記憶體及位址與資料的差異">
                <defs>
                  <marker id="c3-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#7c3aed" />
                  </marker>
                </defs>
                {/* Left: Register File */}
                <rect x={28} y={20} width={376} height={268} rx={20} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.5} />
                <text x={54} y={58} fontSize={20} fontWeight={700} fill="#1d4ed8">暫存器（CPU 內部 32 個高速格）</text>
                <text x={54} y={84} fontSize={15} fill="var(--text-secondary)">「名稱」是標籤，「格子內」才是數值</text>

                <rect x={54} y={108} width={104} height={64} rx={10} fill="#1d4ed8" />
                <text x={106} y={148} textAnchor="middle" fontSize={24} fontWeight={700} fill="#ffffff" fontFamily="IBM Plex Mono, monospace">$s1</text>
                <rect x={168} y={108} width={210} height={64} rx={10} fill="#ffffff" stroke="#93c5fd" strokeWidth={2} />
                <text x={273} y={150} textAnchor="middle" fontSize={32} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">
                  {l3Mode === 'value' ? '10' : '1000'}
                </text>

                <rect x={54} y={192} width={324} height={70} rx={12} fill="#ffffff" stroke="#bfdbfe" strokeWidth={1.8} />
                <text x={216} y={222} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--text-main)">
                  {l3Mode === 'value' ? '目前用途：存放一般運算數值' : '目前用途：存放記憶體的「基底位址」'}
                </text>
                <text x={216} y={248} textAnchor="middle" fontSize={15} fill="var(--text-muted)">
                  {l3Mode === 'value' ? '可直接拿來與 $s0 (=20) 相加得到 30' : '1000 + 偏移量 8 → 指向記憶體位址 1008'}
                </text>

                {/* Arrow when in address mode */}
                {l3Mode === 'address' && (
                  <g>
                    <path d="M 382 140 C 446 140, 446 218, 520 218" fill="none" stroke="#7c3aed" strokeWidth={3.5} strokeDasharray="8 5" markerEnd="url(#c3-arr)" />
                    <rect x={410} y={154} width={96} height={32} rx={8} fill="#7c3aed" />
                    <text x={458} y={176} textAnchor="middle" fontSize={15} fontWeight={700} fill="#ffffff" fontFamily="IBM Plex Mono, monospace">+ 8 位址</text>
                  </g>
                )}

                {/* Right: Data Memory */}
                <rect x={528} y={20} width={404} height={268} rx={20} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={2.5} />
                <text x={554} y={58} fontSize={20} fontWeight={700} fill="#6d28d9">資料記憶體（大容量倉庫）</text>
                <text x={554} y={84} fontSize={15} fill="var(--text-secondary)">左欄是「位址（門牌）」，右欄才是「資料」</text>

                {[
                  { addr: 1000, val: 15, y: 102, hit: false },
                  { addr: 1004, val: 42, y: 152, hit: false },
                  { addr: 1008, val: 99, y: 202, hit: l3Mode === 'address' },
                ].map((row) => (
                  <g key={row.addr}>
                    <rect
                      x={554}
                      y={row.y}
                      width={130}
                      height={42}
                      rx={8}
                      fill={row.hit ? '#7c3aed' : '#ede9fe'}
                    />
                    <text
                      x={619}
                      y={row.y + 27}
                      textAnchor="middle"
                      fontSize={18}
                      fontWeight={700}
                      fill={row.hit ? '#ffffff' : '#5b21b6'}
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      位址 {row.addr}
                    </text>
                    <rect
                      x={694}
                      y={row.y}
                      width={212}
                      height={42}
                      rx={8}
                      fill={row.hit ? '#f0fdf4' : '#ffffff'}
                      stroke={row.hit ? '#16a34a' : '#ddd6fe'}
                      strokeWidth={row.hit ? 2.5 : 1.5}
                    />
                    <text
                      x={800}
                      y={row.y + 28}
                      textAnchor="middle"
                      fontSize={22}
                      fontWeight={700}
                      fill={row.hit ? '#15803d' : 'var(--text-main)'}
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      資料 = {row.val}
                    </text>
                  </g>
                ))}
              </svg>
              <div className="stage-inline-controls">
                <button
                  type="button"
                  className={`stage-chip ${l3Mode === 'value' ? 'is-active' : ''}`}
                  onClick={() => setL3Mode('value')}
                >
                  情境 A：$s1 存一般數字（10）
                </button>
                <button
                  type="button"
                  className={`stage-chip ${l3Mode === 'address' ? 'is-active' : ''}`}
                  onClick={() => setL3Mode('address')}
                >
                  情境 B：$s1 存記憶體位址（1000 → 找到 1008 裡的 99）
                </button>
              </div>
            </div>
          )}

          {stepIdx === 3 && (
            <div className="visual-inner">
              <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="PC 程式計數器與每次加 4">
                <defs>
                  <marker id="c4-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#7c3aed" />
                  </marker>
                </defs>
                {/* PC Box */}
                <rect x={44} y={66} width={210} height={148} rx={20} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={3} />
                <text x={149} y={102} textAnchor="middle" fontSize={18} fontWeight={700} fill="#6d28d9">程式計數器 (PC)</text>
                <text x={149} y={162} textAnchor="middle" fontSize={44} fontWeight={700} fill="#5b21b6" fontFamily="IBM Plex Mono, monospace">
                  {l4Pc}
                </text>
                <text x={149} y={196} textAnchor="middle" fontSize={15} fill="var(--text-secondary)">指向目前要執行的位址</text>

                {/* Arrow to selected row */}
                <line
                  x1={256}
                  y1={140}
                  x2={358}
                  y2={62 + ((l4Pc - 1000) / 4) * 58}
                  stroke="#7c3aed"
                  strokeWidth={3.5}
                  markerEnd="url(#c4-arr)"
                />

                {/* Instruction Memory Strip */}
                {[
                  { addr: 1000, asm: 'add $s2, $s1, $s0', bytes: '1000~1003 (4 bytes)' },
                  { addr: 1004, asm: 'lw  $t0, 8($s1)', bytes: '1004~1007 (4 bytes)' },
                  { addr: 1008, asm: 'sw  $t0, 8($s1)', bytes: '1008~1011 (4 bytes)' },
                  { addr: 1012, asm: 'beq $s1, $s2, 3', bytes: '1012~1015 (4 bytes)' },
                ].map((row, idx) => {
                  const y = 34 + idx * 58;
                  const active = row.addr === l4Pc;
                  return (
                    <g key={row.addr} style={{ cursor: 'pointer' }} onClick={() => setL4Pc(row.addr)}>
                      <rect
                        x={368}
                        y={y}
                        width={548}
                        height={48}
                        rx={12}
                        fill={active ? '#f5f3ff' : 'var(--bg-surface)'}
                        stroke={active ? '#7c3aed' : 'var(--border)'}
                        strokeWidth={active ? 2.8 : 1.5}
                      />
                      <text x={392} y={y + 30} fontSize={18} fontWeight={700} fill={active ? '#6d28d9' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">
                        {row.addr}
                      </text>
                      <text x={476} y={y + 30} fontSize={19} fontWeight={700} fill="var(--text-main)" fontFamily="IBM Plex Mono, monospace">
                        {row.asm}
                      </text>
                      <text x={896} y={y + 29} textAnchor="end" fontSize={14} fill="var(--text-muted)" fontFamily="IBM Plex Mono, monospace">
                        {row.bytes}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="stage-inline-controls">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setL4Pc((p) => (p >= 1012 ? 1000 : p + 4))}
                >
                  執行下一條指令（PC = PC + 4）
                </button>
                <span className="inline-note mono">
                  目前 PC = {l4Pc} → 下一條 = {l4Pc + 4}（每條指令佔 32 bits = 4 bytes）
                </span>
              </div>
            </div>
          )}

          {stepIdx === 4 && (
            <div className="visual-inner">
              <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="ALU 運算單元概念與工程符號">
                <defs>
                  <marker id="c5-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
                  </marker>
                  <marker id="c5-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
                  </marker>
                  <marker id="c5-arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#ea580c" />
                  </marker>
                </defs>
                {/* Inputs */}
                <rect x={44} y={48} width={156} height={74} rx={14} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.2} />
                <text x={122} y={76} textAnchor="middle" fontSize={14} fill="#1d4ed8">輸入 A</text>
                <text x={122} y={108} textAnchor="middle" fontSize={30} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">10</text>

                <rect x={44} y={158} width={156} height={74} rx={14} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.2} />
                <text x={122} y={186} textAnchor="middle" fontSize={14} fill="#1d4ed8">輸入 B</text>
                <text x={122} y={218} textAnchor="middle" fontSize={30} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">20</text>

                <line x1={202} y1={85} x2={346} y2={85} stroke="#2563eb" strokeWidth={3.5} markerEnd="url(#c5-arr-b)" />
                <line x1={202} y1={195} x2={346} y2={195} stroke="#2563eb" strokeWidth={3.5} markerEnd="url(#c5-arr-b)" />

                {/* Control input from top */}
                <rect x={384} y={6} width={174} height={36} rx={10} fill="#fff7ed" stroke="#ea580c" strokeWidth={2} />
                <text x={471} y={29} textAnchor="middle" fontSize={16} fontWeight={700} fill="#c2410c">動作：{l5OpLabel}</text>
                <line x1={471} y1={44} x2={471} y2={62} stroke="#ea580c" strokeWidth={2.8} strokeDasharray="5 3" markerEnd="url(#c5-arr-o)" />

                {/* ALU Block (Concept vs Textbook Symbol) */}
                {l5SymbolMode === 'concept' ? (
                  <g>
                    <rect x={354} y={66} width={234} height={152} rx={22} fill="var(--bg-surface)" stroke="#1e293b" strokeWidth={2.8} />
                    <text x={471} y={128} textAnchor="middle" fontSize={26} fontWeight={700} fill="var(--text-main)">運算單元</text>
                    <text x={471} y={160} textAnchor="middle" fontSize={18} fontWeight={600} fill="var(--text-muted)" fontFamily="IBM Plex Mono, monospace">ALU</text>
                    <text x={471} y={194} textAnchor="middle" fontSize={15} fill="#ea580c">依指令切換運算方式</text>
                  </g>
                ) : (
                  <g>
                    <polygon
                      points="366,52 574,98 574,186 366,232 366,164 414,142 366,120"
                      fill="var(--bg-surface)"
                      stroke="#1e293b"
                      strokeWidth={2.8}
                    />
                    <text x={486} y={144} textAnchor="middle" fontSize={28} fontWeight={700} fill="var(--text-main)">ALU</text>
                    <text x={486} y={170} textAnchor="middle" fontSize={14} fill="var(--text-muted)">課本工程符號</text>
                  </g>
                )}

                {/* Output */}
                <line x1={590} y1={142} x2={710} y2={142} stroke="#16a34a" strokeWidth={4} markerEnd="url(#c5-arr-g)" />
                <rect x={718} y={84} width={196} height={116} rx={18} fill="#f0fdf4" stroke="#16a34a" strokeWidth={2.8} />
                <text x={816} y={118} textAnchor="middle" fontSize={16} fontWeight={700} fill="#15803d">計算結果</text>
                <text x={816} y={170} textAnchor="middle" fontSize={42} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">
                  {l5Result}
                </text>
              </svg>
              <div className="stage-inline-controls">
                {(['add', 'sub', 'and', 'or'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    className={`stage-chip ${l5Op === op ? 'is-active' : ''}`}
                    onClick={() => setL5Op(op)}
                  >
                    {op === 'add' ? '加法 (+)' : op === 'sub' ? '減法 (−)' : op === 'and' ? 'AND (&)' : 'OR (|)'}
                  </button>
                ))}
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setL5SymbolMode((m) => (m === 'concept' ? 'symbol' : 'concept'))}
                >
                  {l5SymbolMode === 'concept' ? '預覽課本 ALU 符號' : '切回概念方塊'}
                </button>
              </div>
            </div>
          )}

          {stepIdx === 5 && (
            <div className="visual-inner">
              <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="MUX 二選一資料選擇器">
                <defs>
                  <marker id="c6-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
                  </marker>
                  <marker id="c6-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
                  </marker>
                  <marker id="c6-arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#ea580c" />
                  </marker>
                </defs>

                {/* Input 0 */}
                <rect x={44} y={52} width={206} height={74} rx={14} fill={l6Sel === 0 ? '#eff6ff' : 'var(--bg-subtle)'} stroke={l6Sel === 0 ? '#2563eb' : 'var(--border)'} strokeWidth={l6Sel === 0 ? 3 : 1.5} />
                <text x={147} y={78} textAnchor="middle" fontSize={14} fontWeight={600} fill={l6Sel === 0 ? '#1d4ed8' : 'var(--text-muted)'}>選項 0：來自暫存器</text>
                <text x={147} y={112} textAnchor="middle" fontSize={32} fontWeight={700} fill={l6Sel === 0 ? '#1d4ed8' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">20</text>
                <line x1={252} y1={89} x2={394} y2={89} stroke={l6Sel === 0 ? '#2563eb' : '#cbd5e1'} strokeWidth={l6Sel === 0 ? 4 : 2} markerEnd={l6Sel === 0 ? 'url(#c6-arr-b)' : undefined} />

                {/* Input 1 */}
                <rect x={44} y={162} width={206} height={74} rx={14} fill={l6Sel === 1 ? '#eff6ff' : 'var(--bg-subtle)'} stroke={l6Sel === 1 ? '#2563eb' : 'var(--border)'} strokeWidth={l6Sel === 1 ? 3 : 1.5} />
                <text x={147} y={188} textAnchor="middle" fontSize={14} fontWeight={600} fill={l6Sel === 1 ? '#1d4ed8' : 'var(--text-muted)'}>選項 1：來自指令偏移量</text>
                <text x={147} y={222} textAnchor="middle" fontSize={32} fontWeight={700} fill={l6Sel === 1 ? '#1d4ed8' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">8</text>
                <line x1={252} y1={199} x2={394} y2={199} stroke={l6Sel === 1 ? '#2563eb' : '#cbd5e1'} strokeWidth={l6Sel === 1 ? 4 : 2} markerEnd={l6Sel === 1 ? 'url(#c6-arr-b)' : undefined} />

                {/* Select Control */}
                <rect x={392} y={4} width={166} height={36} rx={10} fill="#fff7ed" stroke="#ea580c" strokeWidth={2} />
                <text x={475} y={27} textAnchor="middle" fontSize={16} fontWeight={700} fill="#c2410c" fontFamily="IBM Plex Mono, monospace">選擇訊號 = {l6Sel}</text>
                <line x1={475} y1={42} x2={475} y2={58} stroke="#ea580c" strokeWidth={3} strokeDasharray="5 3" markerEnd="url(#c6-arr-o)" />

                {/* MUX Capsule */}
                <rect x={402} y={62} width={146} height={164} rx={36} fill="var(--bg-surface)" stroke="#1e293b" strokeWidth={2.8} />
                <text x={426} y={96} fontSize={20} fontWeight={800} fill={l6Sel === 0 ? '#2563eb' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">0</text>
                <text x={426} y={206} fontSize={20} fontWeight={800} fill={l6Sel === 1 ? '#2563eb' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">1</text>
                <text x={486} y={136} textAnchor="middle" fontSize={22} fontWeight={700} fill="var(--text-main)">選擇器</text>
                <text x={486} y={164} textAnchor="middle" fontSize={17} fontWeight={700} fill="#2563eb" fontFamily="IBM Plex Mono, monospace">MUX</text>

                {/* Internal switch indicator */}
                <line x1={444} y1={l6Sel === 0 ? 89 : 199} x2={548} y2={144} stroke="#16a34a" strokeWidth={4} strokeLinecap="round" opacity={0.35} />

                {/* Output */}
                <line x1={550} y1={144} x2={694} y2={144} stroke="#16a34a" strokeWidth={4} markerEnd="url(#c6-arr-g)" />
                <rect x={702} y={86} width={212} height={116} rx={18} fill="#f0fdf4" stroke="#16a34a" strokeWidth={2.8} />
                <text x={808} y={120} textAnchor="middle" fontSize={16} fontWeight={700} fill="#15803d">送出的數值</text>
                <text x={808} y={172} textAnchor="middle" fontSize={44} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">
                  {l6Sel === 0 ? 20 : 8}
                </text>
              </svg>
              <div className="stage-inline-controls">
                <button
                  type="button"
                  className={`stage-chip ${l6Sel === 0 ? 'is-active' : ''}`}
                  onClick={() => setL6Sel(0)}
                >
                  切換選擇訊號 = 0（送出 20）
                </button>
                <button
                  type="button"
                  className={`stage-chip ${l6Sel === 1 ? 'is-active' : ''}`}
                  onClick={() => setL6Sel(1)}
                >
                  切換選擇訊號 = 1（送出 8）
                </button>
              </div>
            </div>
          )}

          {stepIdx === 6 && (
            <div className="visual-inner">
              <svg viewBox="0 0 960 290" className="concept-svg" role="img" aria-label="藍色資料線與橘色控制訊號線比較">
                <defs>
                  <marker id="c7-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
                  </marker>
                  <marker id="c7-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#ea580c" />
                  </marker>
                  <marker id="c7-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
                  </marker>
                </defs>

                {/* Top Orange Control Layer */}
                <rect x={256} y={14} width={214} height={48} rx={12} fill="#fff7ed" stroke="#ea580c" strokeWidth={2.2} />
                <text x={363} y={34} textAnchor="middle" fontSize={13} fontWeight={700} fill="#c2410c">橘色控制線 ①：決定選哪個輸入</text>
                <text x={363} y={54} textAnchor="middle" fontSize={16} fontWeight={700} fill="#9a3412" fontFamily="IBM Plex Mono, monospace">選擇 = {l7Sel}</text>
                <line x1={363} y1={64} x2={363} y2={116} stroke="#ea580c" strokeWidth={3} strokeDasharray="6 4" markerEnd="url(#c7-o)" />

                <rect x={516} y={14} width={214} height={48} rx={12} fill="#fff7ed" stroke="#ea580c" strokeWidth={2.2} />
                <text x={623} y={34} textAnchor="middle" fontSize={13} fontWeight={700} fill="#c2410c">橘色控制線 ②：決定做什麼運算</text>
                <text x={623} y={54} textAnchor="middle" fontSize={16} fontWeight={700} fill="#9a3412" fontFamily="IBM Plex Mono, monospace">
                  {l7AluOp === 'add' ? '執行加法 (+)' : '執行減法 (−)'}
                </text>
                <line x1={623} y1={64} x2={623} y2={106} stroke="#ea580c" strokeWidth={3} strokeDasharray="6 4" markerEnd="url(#c7-o)" />

                {/* Blue Data Inputs */}
                <rect x={28} y={118} width={150} height={60} rx={12} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.2} />
                <text x={103} y={157} textAnchor="middle" fontSize={28} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">20</text>
                <line x1={180} y1={148} x2={300} y2={148} stroke={l7Sel === 0 ? '#2563eb' : '#cbd5e1'} strokeWidth={l7Sel === 0 ? 3.5 : 2} markerEnd={l7Sel === 0 ? 'url(#c7-b)' : undefined} />

                <rect x={28} y={196} width={150} height={60} rx={12} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.2} />
                <text x={103} y={235} textAnchor="middle" fontSize={28} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">8</text>
                <line x1={180} y1={226} x2={300} y2={226} stroke={l7Sel === 1 ? '#2563eb' : '#cbd5e1'} strokeWidth={l7Sel === 1 ? 3.5 : 2} markerEnd={l7Sel === 1 ? 'url(#c7-b)' : undefined} />

                {/* MUX */}
                <rect x={308} y={122} width={110} height={134} rx={24} fill="var(--bg-surface)" stroke="#1e293b" strokeWidth={2.5} />
                <text x={363} y={196} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--text-main)">MUX</text>

                {/* MUX -> ALU */}
                <line x1={420} y1={189} x2={528} y2={189} stroke="#2563eb" strokeWidth={3.8} markerEnd="url(#c7-b)" />
                <rect x={444} y={160} width={58} height={24} rx={6} fill="#eff6ff" stroke="#2563eb" />
                <text x={473} y={177} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{l7InputB}</text>

                {/* Fixed A = 1000 */}
                <rect x={444} y={114} width={68} height={32} rx={8} fill="#eff6ff" stroke="#2563eb" />
                <text x={478} y={136} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">1000</text>
                <line x1={514} y1={130} x2={530} y2={130} stroke="#2563eb" strokeWidth={3} markerEnd="url(#c7-b)" />

                {/* ALU */}
                <rect x={538} y={112} width={170} height={140} rx={20} fill="var(--bg-surface)" stroke="#1e293b" strokeWidth={2.5} />
                <text x={623} y={176} textAnchor="middle" fontSize={24} fontWeight={700} fill="var(--text-main)">ALU</text>
                <text x={623} y={208} textAnchor="middle" fontSize={16} fontWeight={600} fill="#ea580c">
                  1000 {l7AluOp === 'add' ? '+' : '−'} {l7InputB}
                </text>

                {/* Result */}
                <line x1={710} y1={182} x2={766} y2={182} stroke="#16a34a" strokeWidth={4} markerEnd="url(#c7-g)" />
                <rect x={774} y={128} width={156} height={108} rx={16} fill="#f0fdf4" stroke="#16a34a" strokeWidth={2.5} />
                <text x={852} y={162} textAnchor="middle" fontSize={15} fontWeight={700} fill="#15803d">結果</text>
                <text x={852} y={208} textAnchor="middle" fontSize={36} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">
                  {l7Output}
                </text>
              </svg>
              <div className="stage-inline-controls">
                <button
                  type="button"
                  className={`stage-chip ${l7Sel === 0 ? 'is-active' : ''}`}
                  onClick={() => setL7Sel(0)}
                >
                  控制① 選 0（數值 20）
                </button>
                <button
                  type="button"
                  className={`stage-chip ${l7Sel === 1 ? 'is-active' : ''}`}
                  onClick={() => setL7Sel(1)}
                >
                  控制① 選 1（數值 8）
                </button>
                <button
                  type="button"
                  className={`stage-chip ${l7AluOp === 'add' ? 'is-active' : ''}`}
                  onClick={() => setL7AluOp('add')}
                >
                  控制② 加法 (+)
                </button>
                <button
                  type="button"
                  className={`stage-chip ${l7AluOp === 'sub' ? 'is-active' : ''}`}
                  onClick={() => setL7AluOp('sub')}
                >
                  控制② 減法 (−)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Concise 1-2 sentence takeaway */}
        <p className="focus-takeaway">{lesson.takeaway}</p>

        {/* Visual Clarification Drawer ("不懂這一步") */}
        {showHelp && (
          <div className="help-drawer">
            <div className="help-drawer-title">{lesson.helpTitle}</div>
            <p className="help-drawer-body">{lesson.helpDiagram}</p>
          </div>
        )}

        {/* Bottom 4-button navigation */}
        <div className="focus-footer">
          <div className="focus-footer-left">
            <button
              type="button"
              className="btn-secondary"
              disabled={stepIdx === 0}
              onClick={() => goStep(stepIdx - 1)}
            >
              上一步
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => goStep(0)}
            >
              <RotateCcw size={15} /> 重新開始
            </button>
            <button
              type="button"
              className={`btn-help ${showHelp ? 'is-active' : ''}`}
              onClick={() => setShowHelp((v) => !v)}
            >
              <HelpCircle size={15} /> 不懂這一步
            </button>
          </div>

          {stepIdx < LESSONS.length - 1 ? (
            <button
              type="button"
              className="btn-primary btn-lg"
              onClick={() => goStep(stepIdx + 1)}
            >
              下一步：{LESSONS[stepIdx + 1].short} <ArrowRight size={17} />
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary btn-lg"
              onClick={onFinishToInstructions}
            >
              完成先備知識！開始學第一條指令（add） <ArrowRight size={17} />
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
