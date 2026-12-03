import React from 'react';

interface Fig411Props {
  bwMode?: boolean;
}

/**
 * 圖 4.11：結合不同類別指令所需元件的 MIPS 架構簡單數據通道（課本 p.282）
 * 相較圖 4.2：加入 Sign-extend (16→32) 與 Shift left 2，明確標示 PCSrc / ALUSrc / MemtoReg / RegWrite / MemRead / MemWrite / ALU 運作(4)。
 * 尚未加入：RegDst MUX、主控制單元 Control、ALU Control 與 Branch AND 閘。
 */
export const Fig411IntegratedSvg: React.FC<Fig411Props> = ({ bwMode = false }) => {
  const dataStroke = bwMode ? '#111111' : '#1e293b';
  const ctrlStroke = bwMode ? '#333333' : '#0284c7';

  return (
    <svg
      viewBox="0 0 1040 600"
      className={`dp-svg ${bwMode ? 'dp-svg-bw' : ''}`}
      role="img"
      aria-label="圖 4.11 結合不同類別指令所需元件的 MIPS 架構簡單數據通道（課本 p.282）"
    >
      <defs>
        <marker id="f411-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={dataStroke} />
        </marker>
        <marker id="f411-ctrl" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={ctrlStroke} />
        </marker>
      </defs>
      <rect width={1040} height={600} fill="var(--svg-bg)" />

      {/* Data wires */}
      <g fill="none" stroke={dataStroke} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
        {/* PC -> IMem & Add(PC+4) */}
        <path d="M 88 300 L 122 300" markerEnd="url(#f411-arr)" />
        <path d="M 104 300 L 104 92 L 154 92" markerEnd="url(#f411-arr)" />
        <path d="M 134 136 L 154 136" markerEnd="url(#f411-arr)" />
        {/* Add(PC+4) -> PCSrc MUX top & Branch Add top */}
        <path d="M 216 114 L 832 114" markerEnd="url(#f411-arr)" />
        <path d="M 612 114 L 612 132 L 664 132" markerEnd="url(#f411-arr)" />
        {/* Branch Add -> PCSrc MUX bottom */}
        <path d="M 728 158 L 832 158" markerEnd="url(#f411-arr)" />
        {/* PCSrc MUX -> PC */}
        <path d="M 866 136 L 916 136 L 916 34 L 30 34 L 30 300 L 54 300" markerEnd="url(#f411-arr)" />

        {/* IMem -> Registers & Sign-extend */}
        <path d="M 218 326 L 266 326" />
        <path d="M 266 286 L 266 498" />
        <path d="M 266 286 L 316 286" markerEnd="url(#f411-arr)" />
        <path d="M 266 320 L 316 320" markerEnd="url(#f411-arr)" />
        <path d="M 266 354 L 316 354" markerEnd="url(#f411-arr)" />
        <path d="M 266 498 L 398 498" markerEnd="url(#f411-arr)" />

        {/* Registers -> ALU & ALUSrc MUX & Data Memory Write data */}
        <path d="M 454 302 L 620 302" markerEnd="url(#f411-arr)" />
        <path d="M 454 366 L 540 366" markerEnd="url(#f411-arr)" />
        <path d="M 498 366 L 498 446 L 784 446" markerEnd="url(#f411-arr)" />

        {/* Sign-extend -> ALUSrc MUX & Shift left 2 */}
        <path d="M 476 498 L 516 498 L 516 404 L 540 404" markerEnd="url(#f411-arr)" />
        <path d="M 516 404 L 516 192 L 568 192" markerEnd="url(#f411-arr)" />

        {/* Shift left 2 -> Branch Add */}
        <path d="M 628 184 L 664 184" markerEnd="url(#f411-arr)" />

        {/* ALUSrc MUX -> ALU */}
        <path d="M 572 386 L 620 386" markerEnd="url(#f411-arr)" />

        {/* ALU -> Data Memory & MemtoReg MUX (bottom) */}
        <path d="M 700 366 L 784 366" markerEnd="url(#f411-arr)" />
        <path d="M 744 366 L 744 494 L 914 494 L 914 408 L 932 408" markerEnd="url(#f411-arr)" />

        {/* Data Memory -> MemtoReg MUX (top) */}
        <path d="M 896 370 L 932 370" markerEnd="url(#f411-arr)" />

        {/* MemtoReg MUX -> Registers Write data */}
        <path d="M 964 388 L 998 388 L 998 552 L 290 552 L 290 398 L 316 398" markerEnd="url(#f411-arr)" />
      </g>

      {/* Junction dots */}
      <g fill={dataStroke}>
        <circle cx={104} cy={300} r={4} />
        <circle cx={612} cy={114} r={4} />
        <circle cx={266} cy={326} r={4} />
        <circle cx={266} cy={320} r={4} />
        <circle cx={266} cy={354} r={4} />
        <circle cx={498} cy={366} r={4} />
        <circle cx={516} cy={404} r={4} />
        <circle cx={744} cy={366} r={4} />
      </g>

      {/* Control inputs (not yet connected to Control block) */}
      <g fill="none" stroke={ctrlStroke} strokeWidth={1.8} strokeDasharray="5 3">
        <path d="M 849 66 L 849 94" markerEnd="url(#f411-ctrl)" />
        <path d="M 385 454 L 385 426" markerEnd="url(#f411-ctrl)" />
        <path d="M 556 322 L 556 348" markerEnd="url(#f411-ctrl)" />
        <path d="M 660 264 L 660 296" markerEnd="url(#f411-ctrl)" />
        <path d="M 840 296 L 840 330" markerEnd="url(#f411-ctrl)" />
        <path d="M 840 502 L 840 472" markerEnd="url(#f411-ctrl)" />
        <path d="M 948 318 L 948 352" markerEnd="url(#f411-ctrl)" />
      </g>

      {/* Width ticks */}
      <g stroke={dataStroke} strokeWidth={1.3}>
        <line x1={370} y1={492} x2={378} y2={504} />
        <line x1={488} y1={492} x2={496} y2={504} />
        <line x1={654} y1={276} x2={666} y2={284} />
      </g>
      <text x={366} y={488} fontSize={11} fontWeight={600} fill="var(--svg-ink)">16</text>
      <text x={488} y={488} fontSize={11} fontWeight={600} fill="var(--svg-ink)">32</text>
      <text x={644} y={282} fontSize={10.5} fontWeight={600} fill={ctrlStroke}>4</text>

      {/* Components */}
      <rect x={54} y={268} width={34} height={66} rx={3} className="dp-box" />
      <text x={71} y={306} textAnchor="middle" fontSize={12} fontWeight={700} className="dp-title">PC</text>

      <text x={126} y={140} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--svg-ink)">4</text>
      <polygon points="154,70 216,96 216,132 154,158 154,125 168,114 154,103" className="dp-box" />
      <text x={190} y={118} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">Add</text>

      <rect x={122} y={268} width={96} height={116} rx={4} className="dp-box" />
      <text x={128} y={304} fontSize={10} className="dp-port">Read addr</text>
      <text x={212} y={330} textAnchor="end" fontSize={10} className="dp-port">Instruction</text>
      <text x={170} y={362} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">指令記憶體</text>

      <rect x={316} y={266} width={138} height={156} rx={4} className="dp-box" />
      <text x={323} y={290} fontSize={10} className="dp-port">Read reg 1</text>
      <text x={323} y={324} fontSize={10} className="dp-port">Read reg 2</text>
      <text x={323} y={358} fontSize={10} className="dp-port">Write reg</text>
      <text x={323} y={402} fontSize={10} className="dp-port">Write data</text>
      <text x={448} y={306} textAnchor="end" fontSize={10} className="dp-port">Read data 1</text>
      <text x={448} y={370} textAnchor="end" fontSize={10} className="dp-port">Read data 2</text>
      <text x={392} y={338} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">Registers</text>
      <text x={392} y={353} textAnchor="middle" fontSize={9.5} className="dp-sub">暫存器檔案</text>

      <ellipse cx={437} cy={498} rx={39} ry={34} className="dp-box" />
      <text x={437} y={495} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">Sign-extend</text>
      <text x={437} y={510} textAnchor="middle" fontSize={9.5} className="dp-sub">符號延伸</text>

      <ellipse cx={598} cy={188} rx={30} ry={30} className="dp-box" />
      <text x={598} y={184} textAnchor="middle" fontSize={10.5} fontWeight={700} className="dp-title">Shift</text>
      <text x={598} y={197} textAnchor="middle" fontSize={10.5} fontWeight={700} className="dp-title">left 2</text>

      <polygon points="664,108 728,136 728,178 664,206 664,170 678,157 664,144" className="dp-box" />
      <text x={698} y={154} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">Add</text>
      <text x={701} y={168} textAnchor="middle" fontSize={9} className="dp-sub">ALU result</text>

      <rect x={832} y={96} width={34} height={80} rx={17} className="dp-mux" />
      <text x={849} y={140} textAnchor="middle" fontSize={10} fontWeight={700} className="dp-title" transform="rotate(-90 849 140)">MUX</text>

      <rect x={540} y={348} width={32} height={72} rx={16} className="dp-mux" />
      <text x={556} y={388} textAnchor="middle" fontSize={10} fontWeight={700} className="dp-title" transform="rotate(-90 556 388)">MUX</text>

      <polygon points="620,282 700,314 700,382 620,414 620,364 640,348 620,332" className="dp-box" />
      <text x={656} y={352} textAnchor="middle" fontSize={13.5} fontWeight={700} className="dp-title">ALU</text>
      <text x={694} y={326} textAnchor="end" fontSize={10} className="dp-port">Zero</text>
      <text x={694} y={372} textAnchor="end" fontSize={9.5} className="dp-port">ALU result</text>

      <rect x={784} y={330} width={112} height={140} rx={4} className="dp-box" />
      <text x={790} y={370} fontSize={10} className="dp-port">Address</text>
      <text x={790} y={450} fontSize={10} className="dp-port">Write data</text>
      <text x={890} y={374} textAnchor="end" fontSize={10} className="dp-port">Read data</text>
      <text x={840} y={404} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">Data memory</text>
      <text x={840} y={419} textAnchor="middle" fontSize={9.5} className="dp-sub">數據記憶體</text>

      <rect x={932} y={352} width={32} height={74} rx={16} className="dp-mux" />
      <text x={948} y={392} textAnchor="middle" fontSize={10} fontWeight={700} className="dp-title" transform="rotate(-90 948 392)">MUX</text>

      {/* Control labels */}
      <g fontSize={11} fontWeight={600} fill={ctrlStroke} fontFamily="IBM Plex Mono, sans-serif">
        <text x={849} y={58} textAnchor="middle">PCSrc</text>
        <text x={385} y={468} textAnchor="middle">RegWrite</text>
        <text x={556} y={314} textAnchor="middle">ALUSrc</text>
        <text x={672} y={268}>ALU operation</text>
        <text x={840} y={288} textAnchor="middle">MemWrite</text>
        <text x={840} y={516} textAnchor="middle">MemRead</text>
        <text x={948} y={310} textAnchor="middle">MemtoReg</text>
      </g>

      <text x={20} y={586} fontSize={12} fontWeight={600} fill="var(--svg-muted)">
        圖 4.11 結合不同類別指令所需元件的 MIPS 架構簡單數據通道（加入 Sign-extend 與 Shift left 2；課本 p.282）
      </text>
    </svg>
  );
};
