import React from 'react';

interface Fig415Props {
  bwMode?: boolean;
}

/**
 * 圖 4.15：圖 4.11 的數據通道以及所有需要的多工器及控制訊號（加入選擇器的資料通道，課本 p.287）
 * 相較圖 4.11：新增 RegDst MUX（0=rt[20:16], 1=rd[15:11]）、完整指令位元欄位標示、所有 MUX 0/1 腳位與 ALU Control 單元。
 * 尚未加入：主控制單元 Control 與分支 AND 閘（控制訊號以待連接端點呈現）。
 */
export const Fig415MuxSvg: React.FC<Fig415Props> = ({ bwMode = false }) => {
  const dataStroke = bwMode ? '#111111' : '#1e293b';
  const ctrlStroke = bwMode ? '#333333' : '#ea580c';

  return (
    <svg
      viewBox="0 0 1160 660"
      className={`dp-svg ${bwMode ? 'dp-svg-bw' : ''}`}
      role="img"
      aria-label="圖 4.15 加入選擇器與 ALU Control 的資料通道（課本 p.287）"
    >
      <defs>
        <marker id="f415-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={dataStroke} />
        </marker>
        <marker id="f415-ctrl" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={ctrlStroke} />
        </marker>
      </defs>
      <rect width={1160} height={660} fill="var(--svg-bg)" />

      {/* Data wires */}
      <g fill="none" stroke={dataStroke} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
        {/* PC -> IMem & Add(PC+4) */}
        <path d="M 88 320 L 122 320" markerEnd="url(#f415-arr)" />
        <path d="M 104 320 L 104 92 L 154 92" markerEnd="url(#f415-arr)" />
        <path d="M 134 136 L 154 136" markerEnd="url(#f415-arr)" />
        {/* PC+4 -> PCSrc MUX(0) & Branch Add */}
        <path d="M 216 114 L 962 114" markerEnd="url(#f415-arr)" />
        <path d="M 702 114 L 702 132 L 774 132" markerEnd="url(#f415-arr)" />
        {/* Branch Add -> PCSrc MUX(1) */}
        <path d="M 838 158 L 962 158" markerEnd="url(#f415-arr)" />
        {/* PCSrc MUX -> PC */}
        <path d="M 996 136 L 1054 136 L 1054 34 L 30 34 L 30 320 L 54 320" markerEnd="url(#f415-arr)" />

        {/* IMem -> bit-slice vertical bus */}
        <path d="M 218 344 L 252 344 M 252 302 L 252 536" />
        <path d="M 252 302 L 456 302" markerEnd="url(#f415-arr)" />
        <path d="M 252 336 L 456 336" markerEnd="url(#f415-arr)" />
        <path d="M 358 336 L 358 362 L 386 362" markerEnd="url(#f415-arr)" />
        <path d="M 252 396 L 386 396" markerEnd="url(#f415-arr)" />
        <path d="M 418 378 L 456 378" markerEnd="url(#f415-arr)" />
        <path d="M 252 536 L 496 536" markerEnd="url(#f415-arr)" />
        {/* Instruction[5:0] -> ALU Control */}
        <path d="M 442 536 L 442 594 L 714 594 L 714 544 L 736 544" markerEnd="url(#f415-arr)" />

        {/* Registers -> ALU & ALUSrc MUX & Data Memory */}
        <path d="M 594 316 L 734 316" markerEnd="url(#f415-arr)" />
        <path d="M 594 380 L 656 380" markerEnd="url(#f415-arr)" />
        <path d="M 624 380 L 624 468 L 896 468" markerEnd="url(#f415-arr)" />

        {/* Sign-extend -> ALUSrc MUX(1) & Shift left 2 */}
        <path d="M 574 536 L 606 536 L 606 420 L 656 420" markerEnd="url(#f415-arr)" />
        <path d="M 606 420 L 606 196 L 688 196" markerEnd="url(#f415-arr)" />

        {/* Shift left 2 -> Branch Add */}
        <path d="M 748 184 L 774 184" markerEnd="url(#f415-arr)" />

        {/* ALUSrc MUX -> ALU */}
        <path d="M 688 400 L 734 400" markerEnd="url(#f415-arr)" />

        {/* ALU -> Data Memory & MemtoReg MUX(0, bottom) */}
        <path d="M 814 384 L 896 384" markerEnd="url(#f415-arr)" />
        <path d="M 854 384 L 854 514 L 1024 514 L 1024 430 L 1044 430" markerEnd="url(#f415-arr)" />

        {/* Data Memory -> MemtoReg MUX(1, top) */}
        <path d="M 1006 388 L 1044 388" markerEnd="url(#f415-arr)" />

        {/* MemtoReg MUX -> Registers Write data */}
        <path d="M 1076 408 L 1116 408 L 1116 622 L 430 622 L 430 420 L 456 420" markerEnd="url(#f415-arr)" />
      </g>

      {/* Junction dots */}
      <g fill={dataStroke}>
        <circle cx={104} cy={320} r={4} />
        <circle cx={702} cy={114} r={4} />
        <circle cx={252} cy={344} r={4} />
        <circle cx={252} cy={336} r={4} />
        <circle cx={358} cy={336} r={4} />
        <circle cx={252} cy={396} r={4} />
        <circle cx={442} cy={536} r={4} />
        <circle cx={624} cy={380} r={4} />
        <circle cx={606} cy={420} r={4} />
        <circle cx={854} cy={384} r={4} />
      </g>

      {/* Control inputs (open endpoints before Main Control is added in Fig 4.17) */}
      <g fill="none" stroke={ctrlStroke} strokeWidth={1.9} strokeDasharray="5 3">
        <path d="M 979 66 L 979 94" markerEnd="url(#f415-ctrl)" />
        <path d="M 402 446 L 402 416" markerEnd="url(#f415-ctrl)" />
        <path d="M 525 236 L 525 278" markerEnd="url(#f415-ctrl)" />
        <path d="M 672 332 L 672 362" markerEnd="url(#f415-ctrl)" />
        <path d="M 774 598 L 774 574" markerEnd="url(#f415-ctrl)" />
        <path d="M 774 504 L 774 416" markerEnd="url(#f415-ctrl)" />
        <path d="M 951 312 L 951 346" markerEnd="url(#f415-ctrl)" />
        <path d="M 951 522 L 951 488" markerEnd="url(#f415-ctrl)" />
        <path d="M 1060 334 L 1060 368" markerEnd="url(#f415-ctrl)" />
      </g>

      {/* Width ticks */}
      <g stroke={dataStroke} strokeWidth={1.3}>
        <line x1={470} y1={530} x2={478} y2={542} />
        <line x1={584} y1={530} x2={592} y2={542} />
      </g>
      <text x={466} y={525} fontSize={11} fontWeight={600} fill="var(--svg-ink)">16</text>
      <text x={584} y={525} fontSize={11} fontWeight={600} fill="var(--svg-ink)">32</text>

      {/* Components */}
      <rect x={54} y={288} width={34} height={66} rx={3} className="dp-box" />
      <text x={71} y={326} textAnchor="middle" fontSize={12} fontWeight={700} className="dp-title">PC</text>

      <text x={126} y={140} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--svg-ink)">4</text>
      <polygon points="154,70 216,96 216,132 154,158 154,125 168,114 154,103" className="dp-box" />
      <text x={190} y={118} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">Add</text>

      <rect x={122} y={288} width={96} height={116} rx={4} className="dp-box" />
      <text x={128} y={324} fontSize={10} className="dp-port">Read addr</text>
      <text x={212} y={348} textAnchor="end" fontSize={10} className="dp-port">Instruction</text>
      <text x={212} y={360} textAnchor="end" fontSize={9.5} className="dp-port">[31:0]</text>
      <text x={170} y={388} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">指令記憶體</text>

      {/* RegDst MUX: 0 top, 1 bottom */}
      <rect x={386} y={342} width={32} height={72} rx={16} className="dp-mux" />
      <text x={396} y={366} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">0</text>
      <text x={396} y={400} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">1</text>
      <text x={408} y={382} textAnchor="middle" fontSize={9.5} fontWeight={700} className="dp-title" transform="rotate(-90 408 382)">MUX</text>

      <rect x={456} y={278} width={138} height={160} rx={4} className="dp-box" />
      <text x={463} y={306} fontSize={10} className="dp-port">Read reg 1</text>
      <text x={463} y={340} fontSize={10} className="dp-port">Read reg 2</text>
      <text x={463} y={382} fontSize={10} className="dp-port">Write reg</text>
      <text x={463} y={424} fontSize={10} className="dp-port">Write data</text>
      <text x={588} y={320} textAnchor="end" fontSize={10} className="dp-port">Read data 1</text>
      <text x={588} y={384} textAnchor="end" fontSize={10} className="dp-port">Read data 2</text>
      <text x={534} y={356} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">Registers</text>

      <ellipse cx={535} cy={536} rx={39} ry={34} className="dp-box" />
      <text x={535} y={534} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">Sign-extend</text>

      <ellipse cx={718} cy={190} rx={30} ry={30} className="dp-box" />
      <text x={718} y={186} textAnchor="middle" fontSize={10.5} fontWeight={700} className="dp-title">Shift</text>
      <text x={718} y={199} textAnchor="middle" fontSize={10.5} fontWeight={700} className="dp-title">left 2</text>

      <polygon points="774,108 838,136 838,178 774,206 774,170 788,157 774,144" className="dp-box" />
      <text x={808} y={154} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">Add</text>
      <text x={811} y={168} textAnchor="middle" fontSize={9} className="dp-sub">ALU result</text>

      {/* PCSrc MUX: 0 top, 1 bottom */}
      <rect x={962} y={94} width={34} height={84} rx={17} className="dp-mux" />
      <text x={973} y={118} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">0</text>
      <text x={973} y={162} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">1</text>
      <text x={985} y={140} textAnchor="middle" fontSize={9.5} fontWeight={700} className="dp-title" transform="rotate(-90 985 140)">MUX</text>

      {/* ALUSrc MUX: 0 top, 1 bottom */}
      <rect x={656} y={362} width={32} height={74} rx={16} className="dp-mux" />
      <text x={666} y={384} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">0</text>
      <text x={666} y={424} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">1</text>
      <text x={678} y={402} textAnchor="middle" fontSize={9.5} fontWeight={700} className="dp-title" transform="rotate(-90 678 402)">MUX</text>

      {/* ALU */}
      <polygon points="734,298 814,330 814,398 734,430 734,380 754,364 734,348" className="dp-box" />
      <text x={770} y={368} textAnchor="middle" fontSize={13.5} fontWeight={700} className="dp-title">ALU</text>
      <text x={808} y={342} textAnchor="end" fontSize={10} className="dp-port">Zero</text>
      <text x={808} y={388} textAnchor="end" fontSize={9.5} className="dp-port">ALU result</text>

      {/* ALU Control */}
      <ellipse cx={774} cy={538} rx={38} ry={34} className="dp-ctrl-box" />
      <text x={774} y={535} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-ctrl-title">ALU</text>
      <text x={774} y={549} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-ctrl-title">control</text>

      {/* Data Memory */}
      <rect x={896} y={346} width={110} height={142} rx={4} className="dp-box" />
      <text x={902} y={388} fontSize={10} className="dp-port">Address</text>
      <text x={902} y={472} fontSize={10} className="dp-port">Write data</text>
      <text x={1000} y={392} textAnchor="end" fontSize={10} className="dp-port">Read data</text>
      <text x={951} y={420} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">Data memory</text>

      {/* MemtoReg MUX: TOP = 1, BOTTOM = 0 */}
      <rect x={1044} y={368} width={32} height={76} rx={16} className="dp-mux" />
      <text x={1054} y={392} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">1</text>
      <text x={1054} y={434} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">0</text>
      <text x={1066} y={408} textAnchor="middle" fontSize={9.5} fontWeight={700} className="dp-title" transform="rotate(-90 1066 408)">MUX</text>

      {/* Bit slice labels */}
      <g fontSize={10.5} fontFamily="IBM Plex Mono, sans-serif" fill="var(--svg-ink)">
        <text x={258} y={296}>Instruction [25:21]</text>
        <text x={258} y={330}>Instruction [20:16]</text>
        <text x={258} y={390}>Instruction [15:11]</text>
        <text x={258} y={530}>Instruction [15:0]</text>
        <text x={454} y={588}>Instruction [5:0]</text>
      </g>

      {/* Control labels */}
      <g fontSize={11} fontWeight={600} fill={ctrlStroke} fontFamily="IBM Plex Mono, sans-serif">
        <text x={979} y={58} textAnchor="middle">PCSrc</text>
        <text x={402} y={460} textAnchor="middle">RegDst</text>
        <text x={525} y={228} textAnchor="middle">RegWrite</text>
        <text x={672} y={325} textAnchor="middle">ALUSrc</text>
        <text x={774} y={612} textAnchor="middle">ALUOp (2-bit)</text>
        <text x={951} y={304} textAnchor="middle">MemWrite</text>
        <text x={951} y={536} textAnchor="middle">MemRead</text>
        <text x={1060} y={326} textAnchor="middle">MemtoReg</text>
      </g>

      <text x={20} y={646} fontSize={12} fontWeight={600} fill="var(--svg-muted)">
        圖 4.15 圖 4.11 的數據通道加上 RegDst MUX、位元欄位標示與 ALU Control（尚未加入主控制單元；課本 p.287）
      </text>
    </svg>
  );
};
