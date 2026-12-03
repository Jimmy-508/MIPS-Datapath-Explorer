import React from 'react';

interface Fig424Props {
  bwMode?: boolean;
  highlightJump?: boolean;
}

/**
 * 圖 4.24：簡單的控制單元及數據通道經延伸以處理跳躍（jump）指令（課本 p.295）
 * 嚴格保留課本圖 4.24 拓樸：
 * - Control 新增 Jump 控制訊號（位於 RegDst 與 Branch 之間）
 * - Instruction[25–0] (26-bit) -> 上方 Shift left 2 (28-bit)
 * - PC+4[31–28] (4-bit) 與 28-bit 串接成 Jump address[31–0]
 * - 右上角新增 Jump MUX：**上方腳位 = 1（Jump address）**、**下方腳位 = 0（PCSrc MUX 輸出）**，由上方 Jump 訊號控制
 */
export const Fig424JumpSvg: React.FC<Fig424Props> = ({
  bwMode = false,
  highlightJump = true,
}) => {
  const baseStroke = bwMode ? '#666666' : '#94a3b8';
  const jumpData = bwMode ? '#000000' : highlightJump ? '#7c3aed' : '#1e293b';
  const jumpCtrl = bwMode ? '#111111' : highlightJump ? '#ea580c' : '#0284c7';

  return (
    <svg
      viewBox="0 0 1240 760"
      className={`dp-svg ${bwMode ? 'dp-svg-bw' : ''}`}
      role="img"
      aria-label="圖 4.24 包含 Jump 的完整控制單元與資料通道（課本 p.295）"
    >
      <defs>
        <marker id="f424-base" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={baseStroke} />
        </marker>
        <marker id="f424-jump" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={jumpData} />
        </marker>
        <marker id="f424-ctrl" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={jumpCtrl} />
        </marker>
      </defs>
      <rect width={1240} height={760} fill="var(--svg-bg)" />

      {/* Base non-jump paths (dimmed slightly when highlightJump=true so Jump path stands out just like p.295) */}
      <g fill="none" stroke={baseStroke} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
        {/* PC+4 -> PCSrc MUX (0) & Branch Add */}
        <path d="M 214 148 L 986 148" markerEnd="url(#f424-base)" />
        <path d="M 716 148 L 716 178 L 800 178" markerEnd="url(#f424-base)" />
        <path d="M 862 204 L 986 204" markerEnd="url(#f424-base)" />
        {/* PCSrc MUX output -> Jump MUX (0, BOTTOM!) */}
        <path d="M 1020 176 L 1054 176 L 1054 196 L 1074 196" markerEnd="url(#f424-base)" />

        {/* Standard Instruction slices & Register/ALU/Mem datapath */}
        <path d="M 252 430 L 474 430" markerEnd="url(#f424-base)" />
        <path d="M 252 462 L 474 462" markerEnd="url(#f424-base)" />
        <path d="M 378 462 L 378 482 L 404 482" markerEnd="url(#f424-base)" />
        <path d="M 252 512 L 404 512" markerEnd="url(#f424-base)" />
        <path d="M 436 496 L 474 496" markerEnd="url(#f424-base)" />
        <path d="M 252 630 L 516 630" markerEnd="url(#f424-base)" />
        <path d="M 468 630 L 468 686 L 732 686 L 732 632 L 756 632" markerEnd="url(#f424-base)" />
        <path d="M 612 444 L 754 444" markerEnd="url(#f424-base)" />
        <path d="M 612 504 L 674 504" markerEnd="url(#f424-base)" />
        <path d="M 644 504 L 644 574 L 916 574" markerEnd="url(#f424-base)" />
        <path d="M 594 630 L 626 630 L 626 542 L 674 542" markerEnd="url(#f424-base)" />
        <path d="M 626 542 L 626 244 L 708 244" markerEnd="url(#f424-base)" />
        <path d="M 768 230 L 800 230" markerEnd="url(#f424-base)" />
        <path d="M 706 524 L 754 524" markerEnd="url(#f424-base)" />
        <path d="M 834 506 L 916 506" markerEnd="url(#f424-base)" />
        <path d="M 874 506 L 874 618 L 1044 618 L 1044 548 L 1064 548" markerEnd="url(#f424-base)" />
        <path d="M 1026 508 L 1064 508" markerEnd="url(#f424-base)" />
        <path d="M 1096 528 L 1146 528 L 1146 716 L 450 716 L 450 536 L 474 536" markerEnd="url(#f424-base)" />

        {/* Non-jump control lines */}
        <g strokeDasharray="4 3" strokeWidth={1.3}>
          <path d="M 386 248 L 408 248 L 408 214 L 306 214 L 306 406 L 420 406 L 420 462" markerEnd="url(#f424-base)" />
          <path d="M 392 280 L 920 280 L 920 292" markerEnd="url(#f424-base)" />
          <path d="M 392 296 L 902 296 L 902 632 L 972 632 L 972 602" markerEnd="url(#f424-base)" />
          <path d="M 392 312 L 1080 312 L 1080 490" markerEnd="url(#f424-base)" />
          <path d="M 392 328 L 844 328 L 844 662 L 794 662 L 794 654" markerEnd="url(#f424-base)" />
          <path d="M 392 344 L 972 344 L 972 468" markerEnd="url(#f424-base)" />
          <path d="M 392 360 L 690 360 L 690 486" markerEnd="url(#f424-base)" />
          <path d="M 386 376 L 542 376 L 542 404" markerEnd="url(#f424-base)" />
          <path d="M 794 588 L 794 536" markerEnd="url(#f424-base)" />
          <path d="M 834 458 L 866 458 L 866 312 L 920 312" markerEnd="url(#f424-base)" />
          <path d="M 966 302 L 1003 302 L 1003 224" markerEnd="url(#f424-base)" />
        </g>
      </g>

      {/* ================================================================
          HIGHLIGHTED JUMP EXECUTION PATH (exact Fig 4.24 topology, p.295)
          ================================================================ */}
      <g fill="none" stroke={jumpData} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
        {/* PC -> IMem & PC+4 Adder */}
        <path d="M 92 430 L 128 430" markerEnd="url(#f424-jump)" />
        <path d="M 108 430 L 108 124 L 152 124" markerEnd="url(#f424-jump)" />
        <path d="M 130 172 L 152 172" markerEnd="url(#f424-jump)" />
        {/* IMem -> Instruction[25–0] UP to top Shift left 2 */}
        <path d="M 222 454 L 252 454 L 252 84 L 392 84" markerEnd="url(#f424-jump)" />
        {/* Top Shift left 2 (28-bit) + PC+4[31–28] (4-bit) -> Jump address[31–0] -> Jump MUX (1, TOP!) */}
        <path d="M 454 84 L 1044 84 L 1044 152 L 1074 152" markerEnd="url(#f424-jump)" />
        {/* PC+4 [31–28] tap joining into Jump address bus */}
        <path d="M 214 148 L 542 148 L 542 84" />
        {/* Jump MUX output -> top feedback rail -> PC */}
        <path d="M 1110 174 L 1164 174 L 1164 32 L 30 32 L 30 430 L 58 430" markerEnd="url(#f424-jump)" />
      </g>

      {/* Jump control path: Instruction[31–26] -> Control -> Jump -> Jump MUX TOP */}
      <g fill="none" stroke={jumpCtrl} strokeWidth={2.4} strokeDasharray="6 3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 252 312 L 324 312" markerEnd="url(#f424-ctrl)" />
        <path d="M 392 264 L 468 264 L 468 120 L 1092 120 L 1092 132" markerEnd="url(#f424-ctrl)" />
      </g>

      {/* Junction dots on Jump path */}
      <g fill={jumpData}>
        <circle cx={108} cy={430} r={4.2} />
        <circle cx={252} cy={454} r={4.2} />
        <circle cx={252} cy={312} r={4.2} />
        <circle cx={542} cy={84} r={4.5} />
        <circle cx={252} cy={148} r={0} />
      </g>
      <circle cx={542} cy={148} r={4.2} fill={jumpData} />

      {/* Bus width tick marks for Jump concatenation (26 -> 28 + 4 -> 32) */}
      <g stroke={jumpData} strokeWidth={1.5}>
        <line x1={374} y1={78} x2={382} y2={90} />
        <line x1={470} y1={78} x2={478} y2={90} />
        <line x1={536} y1={130} x2={548} y2={138} />
      </g>
      <text x={372} y={104} fontSize={10.5} fontWeight={700} fill={jumpData}>26</text>
      <text x={470} y={72} fontSize={10.5} fontWeight={700} fill={jumpData}>28</text>
      <text x={554} y={140} fontSize={10.5} fontWeight={700} fill={jumpData}>4 (PC+4[31–28])</text>

      {/* ================================================================
          COMPONENTS
          ================================================================ */}
      {/* PC */}
      <rect x={58} y={392} width={34} height={76} rx={3} className="dp-box" />
      <text x={75} y={435} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-title">PC</text>

      {/* Constant 4 & PC+4 Adder */}
      <text x={122} y={177} textAnchor="end" fontSize={14} fontWeight={700} fill="var(--svg-ink)">4</text>
      <polygon points="152,100 214,128 214,168 152,196 152,160 168,148 152,136" className="dp-box" />
      <text x={188} y={152} textAnchor="middle" fontSize={12} fontWeight={700} className="dp-title">Add</text>

      {/* Top Jump Shift Left 2 (26 -> 28) */}
      <ellipse cx={423} cy={84} rx={31} ry={28} className="dp-box" stroke={jumpData} strokeWidth={2.2} />
      <text x={423} y={80} textAnchor="middle" fontSize={10.5} fontWeight={700} className="dp-title">Shift</text>
      <text x={423} y={94} textAnchor="middle" fontSize={10.5} fontWeight={700} className="dp-title">left 2</text>

      {/* Instruction Memory */}
      <rect x={128} y={392} width={94} height={124} rx={4} className="dp-box" />
      <text x={135} y={432} fontSize={10} className="dp-port">Read addr</text>
      <text x={215} y={456} textAnchor="end" fontSize={10} className="dp-port">Instruction</text>
      <text x={215} y={468} textAnchor="end" fontSize={9.5} className="dp-port">[31–0]</text>
      <text x={175} y={498} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">指令記憶體</text>

      {/* Control Oval (with Jump output!) */}
      <ellipse cx={358} cy={312} rx={34} ry={82} className="dp-ctrl-box" />
      <text x={358} y={308} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-ctrl-title">Control</text>
      <text x={358} y={325} textAnchor="middle" fontSize={11} className="dp-ctrl-sub">控制單元</text>

      {/* PCSrc MUX (0 top, 1 bottom) */}
      <g opacity={highlightJump ? 0.55 : 1}>
        <rect x={986} y={132} width={34} height={90} rx={17} className="dp-mux" />
        <text x={997} y={154} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">0</text>
        <text x={997} y={208} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-port">1</text>
        <text x={1009} y={178} textAnchor="middle" fontSize={9.5} fontWeight={700} className="dp-title" transform="rotate(-90 1009 178)">MUX</text>
      </g>

      {/* NEW JUMP MUX (EXACT TEXTBOOK p.295 ORDER: TOP = 1 Jump address, BOTTOM = 0 PCSrc MUX!) */}
      <rect x={1074} y={132} width={36} height={86} rx={18} className="dp-mux" stroke={jumpData} strokeWidth={2.4} />
      <text x={1085} y={156} textAnchor="middle" fontSize={11.5} fontWeight={800} fill={jumpData}>1</text>
      <text x={1085} y={200} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-port">0</text>
      <text x={1098} y={176} textAnchor="middle" fontSize={9.5} fontWeight={700} className="dp-title" transform="rotate(-90 1098 176)">MUX</text>

      {/* Remaining standard components (dimmed if highlightJump) */}
      <g opacity={highlightJump ? 0.45 : 1}>
        <rect x={404} y={462} width={32} height={68} rx={16} className="dp-mux" />
        <text x={414} y={486} textAnchor="middle" fontSize={10.5} className="dp-port">0</text>
        <text x={414} y={516} textAnchor="middle" fontSize={10.5} className="dp-port">1</text>

        <rect x={474} y={404} width={138} height={154} rx={4} className="dp-box" />
        <text x={544} y={484} textAnchor="middle" fontSize={12} fontWeight={700} className="dp-title">Registers</text>

        <ellipse cx={555} cy={630} rx={39} ry={34} className="dp-box" />
        <text x={555} y={634} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">Sign-extend</text>

        <ellipse cx={738} cy={238} rx={30} ry={30} className="dp-box" />
        <text x={738} y={241} textAnchor="middle" fontSize={10} fontWeight={700} className="dp-title">Shift L2</text>

        <polygon points="800,154 862,182 862,224 800,252 800,216 816,203 800,190" className="dp-box" />
        <text x={834} y={206} textAnchor="middle" fontSize={11} fontWeight={700} className="dp-title">Add</text>

        <path d="M 920 282 L 944 282 A 20 20 0 0 1 944 322 L 920 322 Z" className="dp-ctrl-box" />
        <text x={939} y={306} textAnchor="middle" fontSize={9.5} fontWeight={700} className="dp-ctrl-title">AND</text>

        <rect x={674} y={486} width={32} height={72} rx={16} className="dp-mux" />
        <text x={684} y={508} textAnchor="middle" fontSize={10.5} className="dp-port">0</text>
        <text x={684} y={546} textAnchor="middle" fontSize={10.5} className="dp-port">1</text>

        <polygon points="754,420 834,452 834,520 754,552 754,502 774,486 754,470" className="dp-box" />
        <text x={788} y={490} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-title">ALU</text>

        <ellipse cx={794} cy={622} rx={38} ry={32} className="dp-ctrl-box" />
        <text x={794} y={626} textAnchor="middle" fontSize={10.5} fontWeight={700} className="dp-ctrl-title">ALU ctrl</text>

        <rect x={916} y={468} width={110} height={134} rx={4} className="dp-box" />
        <text x={971} y={538} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-title">Data memory</text>

        <rect x={1064} y={490} width={32} height={72} rx={16} className="dp-mux" />
        <text x={1074} y={512} textAnchor="middle" fontSize={10.5} className="dp-port">1</text>
        <text x={1074} y={552} textAnchor="middle" fontSize={10.5} className="dp-port">0</text>
      </g>

      {/* Jump-specific Labels */}
      <g fontSize={11} fontWeight={700} fontFamily="IBM Plex Mono, Noto Sans TC, sans-serif">
        <text x={256} y={72} fill={jumpData}>Instruction [25–0]</text>
        <text x={630} y={74} fill={jumpData}>Jump address [31–0]（跳躍位址）</text>
        <text x={256} y={294} fontSize={10.5} fill={jumpCtrl}>Instruction</text>
        <text x={256} y={306} fontSize={10.5} fill={jumpCtrl}>[31–26]</text>
        <text x={402} y={260} fill={jumpCtrl}>Jump</text>
        <text x={1100} y={114} fill={jumpCtrl}>Jump = 1</text>
      </g>

      {/* Control list labels */}
      <g fontSize={10} fill="var(--svg-muted)" fontFamily="IBM Plex Mono, sans-serif">
        <text x={402} y={244}>RegDst</text>
        <text x={402} y={276}>Branch</text>
        <text x={402} y={292}>MemRead</text>
        <text x={402} y={308}>MemtoReg</text>
        <text x={402} y={324}>ALUOp</text>
        <text x={402} y={340}>MemWrite</text>
        <text x={402} y={356}>ALUSrc</text>
        <text x={402} y={372}>RegWrite</text>
      </g>

      <text x={24} y={748} fontSize={12} fontWeight={600} fill="var(--svg-muted)">
        圖 4.24 簡單的控制單元及數據通道經延伸以處理跳躍（jump）指令（新增 Jump 控制線、26→28 位元左移與右上角 Jump MUX；課本 p.295）
      </text>
    </svg>
  );
};
