import React from 'react';

interface EvolutionSvgProps {
  bwMode?: boolean;
}

/**
 * 圖 4.2：MIPS 子集合的基本實作（基本 CPU 資料通道，課本 p.270）
 * 保留課本原拓樸：PC、指令記憶體、兩個加法器、三個 MUX、暫存器檔案、控制單元、ALU、數據記憶體與 Branch AND 閘。
 */
export const Fig42BasicSvg: React.FC<EvolutionSvgProps> = ({ bwMode = false }) => {
  const dataStroke = bwMode ? '#111111' : '#1e293b';
  const ctrlStroke = bwMode ? '#333333' : '#0284c7';

  return (
    <svg
      viewBox="0 0 1000 540"
      className={`dp-svg ${bwMode ? 'dp-svg-bw' : ''}`}
      role="img"
      aria-label="圖 4.2 MIPS 子集合的基本實作（課本 p.270）"
    >
      <defs>
        <marker id="f42-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={dataStroke} />
        </marker>
        <marker id="f42-ctrl" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={ctrlStroke} />
        </marker>
      </defs>
      <rect width={1000} height={540} fill="var(--svg-bg)" />

      {/* Data wires */}
      <g fill="none" stroke={dataStroke} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
        {/* PC -> IMem & Add(PC+4) */}
        <path d="M 88 260 L 122 260" markerEnd="url(#f42-arr)" />
        <path d="M 104 260 L 104 92 L 178 92" markerEnd="url(#f42-arr)" />
        <path d="M 152 132 L 178 132" markerEnd="url(#f42-arr)" />
        {/* Add(PC+4) -> Top MUX & Branch Add */}
        <path d="M 238 112 L 548 112" markerEnd="url(#f42-arr)" />
        <path d="M 304 112 L 304 152 L 352 152" markerEnd="url(#f42-arr)" />
        {/* Branch Add -> Top MUX */}
        <path d="M 412 172 L 520 172 L 520 138 L 548 138" markerEnd="url(#f42-arr)" />
        {/* Top MUX -> PC */}
        <path d="M 580 125 L 620 125 L 620 38 L 32 38 L 32 260 L 54 260" markerEnd="url(#f42-arr)" />

        {/* IMem -> Registers, Control, ALUSrc MUX, Branch Add */}
        <path d="M 218 286 L 266 286" />
        <path d="M 266 220 L 266 472" />
        {/* To Branch Add */}
        <path d="M 266 220 L 352 192" markerEnd="url(#f42-arr)" />
        {/* To Registers */}
        <path d="M 266 262 L 354 262" markerEnd="url(#f42-arr)" />
        <path d="M 266 290 L 354 290" markerEnd="url(#f42-arr)" />
        <path d="M 266 318 L 354 318" markerEnd="url(#f42-arr)" />
        {/* To Control */}
        <path d="M 266 436 L 354 436" stroke={ctrlStroke} strokeDasharray="5 3" markerEnd="url(#f42-ctrl)" />
        {/* To ALUSrc MUX bottom */}
        <path d="M 266 472 L 516 472 L 516 364 L 548 364" markerEnd="url(#f42-arr)" />

        {/* Registers -> ALU & ALUSrc MUX & Data Memory Write data */}
        <path d="M 476 286 L 624 286" markerEnd="url(#f42-arr)" />
        <path d="M 476 334 L 548 334" markerEnd="url(#f42-arr)" />
        <path d="M 504 334 L 504 426 L 762 426" markerEnd="url(#f42-arr)" />
        {/* ALUSrc MUX -> ALU */}
        <path d="M 580 350 L 624 350" markerEnd="url(#f42-arr)" />
        {/* ALU -> Data Memory & MemtoReg MUX */}
        <path d="M 702 332 L 762 332" markerEnd="url(#f42-arr)" />
        <path d="M 730 332 L 730 468 L 896 468 L 896 366 L 914 366" markerEnd="url(#f42-arr)" />
        {/* Data Memory -> MemtoReg MUX */}
        <path d="M 874 340 L 914 340" markerEnd="url(#f42-arr)" />
        {/* MemtoReg MUX -> Registers Write data */}
        <path d="M 946 352 L 972 352 L 972 504 L 318 504 L 318 354 L 354 354" markerEnd="url(#f42-arr)" />
      </g>

      {/* Junction dots */}
      <g fill={dataStroke}>
        <circle cx={104} cy={260} r={4} />
        <circle cx={304} cy={112} r={4} />
        <circle cx={266} cy={286} r={4} />
        <circle cx={266} cy={262} r={4} />
        <circle cx={266} cy={290} r={4} />
        <circle cx={266} cy={318} r={4} />
        <circle cx={504} cy={334} r={4} />
        <circle cx={730} cy={332} r={4} />
      </g>

      {/* Control wires (dashed blue/grey per textbook p.270) */}
      <g fill="none" stroke={ctrlStroke} strokeWidth={1.7} strokeDasharray="6 3" strokeLinecap="round" strokeLinejoin="round">
        {/* Control -> RegWrite */}
        <path d="M 412 404 L 412 376" markerEnd="url(#f42-ctrl)" />
        {/* Control -> ALUSrc MUX */}
        <path d="M 454 420 L 564 420 L 564 384" markerEnd="url(#f42-ctrl)" />
        {/* Control -> ALU operation */}
        <path d="M 454 432 L 662 432 L 662 374" markerEnd="url(#f42-ctrl)" />
        {/* Control -> MemRead */}
        <path d="M 454 446 L 818 446 L 818 438" markerEnd="url(#f42-ctrl)" />
        {/* Control -> MemWrite */}
        <path d="M 454 456 L 748 456 L 748 274 L 818 274 L 818 308" markerEnd="url(#f42-ctrl)" />
        {/* Control -> MemtoReg MUX */}
        <path d="M 454 468 L 930 468 L 930 388" markerEnd="url(#f42-ctrl)" />
        {/* Control -> Branch AND Gate */}
        <path d="M 432 402 L 432 232 L 672 232 L 672 204 L 696 204" markerEnd="url(#f42-ctrl)" />
        {/* ALU Zero -> AND Gate */}
        <path d="M 702 302 L 724 302 L 724 220 L 696 220" markerEnd="url(#f42-ctrl)" />
        {/* AND Gate -> Top MUX */}
        <path d="M 696 212 L 564 212 L 564 162" markerEnd="url(#f42-ctrl)" />
      </g>

      {/* Components */}
      <rect x={54} y={230} width={34} height={62} rx={3} className="dp-box" />
      <text x={71} y={266} textAnchor="middle" fontSize={12} fontWeight={700} className="dp-title">PC</text>

      <text x={144} y={136} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--svg-ink)">4</text>
      <polygon points="178,72 238,98 238,128 178,154 178,124 192,113 178,102" className="dp-box" />
      <text x={212} y={117} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">Add</text>

      <polygon points="352,132 412,158 412,188 352,214 352,184 366,173 352,162" className="dp-box" />
      <text x={386} y={177} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">Add</text>

      <rect x={122} y={230} width={96} height={112} rx={4} className="dp-box" />
      <text x={128} y={264} fontSize={10} className="dp-port">Address</text>
      <text x={212} y={290} textAnchor="end" fontSize={10} className="dp-port">Instruction</text>
      <text x={170} y={320} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">指令記憶體</text>

      <rect x={354} y={248} width={122} height={128} rx={4} className="dp-box" />
      <text x={360} y={266} fontSize={9.5} className="dp-port">Reg #</text>
      <text x={360} y={294} fontSize={9.5} className="dp-port">Reg #</text>
      <text x={360} y={322} fontSize={9.5} className="dp-port">Reg #</text>
      <text x={360} y={358} fontSize={9.5} className="dp-port">Data</text>
      <text x={422} y={310} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">暫存器檔案</text>
      <text x={422} y={324} textAnchor="middle" fontSize={9.5} className="dp-sub">Registers</text>

      {/* Control oval */}
      <ellipse cx={404} cy={436} rx={52} ry={34} className="dp-ctrl-box" />
      <text x={404} y={434} textAnchor="middle" fontSize={12} fontWeight={700} className="dp-ctrl-title">控制單元</text>
      <text x={404} y={448} textAnchor="middle" fontSize={10} className="dp-ctrl-sub">Control</text>

      {/* 3 MUXes */}
      <rect x={548} y={92} width={32} height={68} rx={16} className="dp-mux" />
      <text x={564} y={130} textAnchor="middle" fontSize={10} fontWeight={700} className="dp-title" transform="rotate(-90 564 130)">MUX</text>

      <rect x={548} y={318} width={32} height={64} rx={16} className="dp-mux" />
      <text x={564} y={354} textAnchor="middle" fontSize={10} fontWeight={700} className="dp-title" transform="rotate(-90 564 354)">MUX</text>

      <rect x={914} y={320} width={32} height={66} rx={16} className="dp-mux" />
      <text x={930} y={356} textAnchor="middle" fontSize={10} fontWeight={700} className="dp-title" transform="rotate(-90 930 356)">MUX</text>

      {/* ALU */}
      <polygon points="624,264 702,296 702,356 624,388 624,340 644,326 624,312" className="dp-box" />
      <text x={662} y={330} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-title">ALU</text>
      <text x={696} y={306} textAnchor="end" fontSize={9.5} className="dp-port">Zero</text>

      {/* AND Gate */}
      <path d="M 736 194 L 714 194 A 18 18 0 0 0 714 230 L 736 230 Z" className="dp-ctrl-box" />
      <text x={718} y={216} textAnchor="middle" fontSize={9.5} fontWeight={700} className="dp-ctrl-title">AND</text>

      {/* Data Memory */}
      <rect x={762} y={308} width={112} height={130} rx={4} className="dp-box" />
      <text x={768} y={336} fontSize={10} className="dp-port">Address</text>
      <text x={768} y={429} fontSize={10} className="dp-port">Data</text>
      <text x={818} y={372} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">數據記憶體</text>
      <text x={818} y={387} textAnchor="middle" fontSize={9.5} className="dp-sub">Data memory</text>

      {/* Control labels */}
      <g fontSize={10.5} fontWeight={600} fill={ctrlStroke} fontFamily="IBM Plex Mono, sans-serif">
        <text x={420} y={392}>RegWrite</text>
        <text x={600} y={205}>Branch</text>
        <text x={590} y={415}>ALU operation</text>
        <text x={824} y={298}>MemWrite</text>
        <text x={824} y={454}>MemRead</text>
      </g>

      <text x={20} y={528} fontSize={12} fontWeight={600} fill="var(--svg-muted)">
        圖 4.2 MIPS 子集合的基本實作（尚未加入符號延伸、左移 2 位元、RegDst MUX 與 ALU Control；課本 p.270）
      </text>
    </svg>
  );
};
