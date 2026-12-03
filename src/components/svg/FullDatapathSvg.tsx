import React from 'react';
import { ComponentId, ControlSignalKey, WireTone } from '../../types/mips';

export interface FullDatapathSvgProps {
  id?: string;
  caption?: string;
  wireTones?: Record<string, WireTone>;
  wireLabels?: Record<string, string>;
  visibleBadges?: string[];
  showValues?: boolean;
  animateFlow?: boolean;
  activeComponents?: ComponentId[];
  errorComponents?: ComponentId[];
  selectedComponent?: ComponentId | null;
  selectedSignal?: ControlSignalKey | null;
  bwMode?: boolean;
  onSelectComponent?: (id: ComponentId) => void;
  onSelectSignal?: (key: ControlSignalKey) => void;
  muxSelections?: {
    RegDst?: 0 | 1;
    ALUSrc?: 0 | 1;
    MemtoReg?: 0 | 1;
    PCSrc?: 0 | 1;
  };
}

const DEFAULT_WIRE_TONE: WireTone = 'inactive';

function getWireStyle(tone: WireTone, bwMode: boolean, isControlLine: boolean) {
  if (bwMode) {
    switch (tone) {
      case 'error':
        return { stroke: '#000000', strokeWidth: 3.8, dashArray: '5 3', opacity: 1 };
      case 'writeback':
        return { stroke: '#000000', strokeWidth: 3.8, dashArray: undefined, opacity: 1 };
      case 'data':
        return { stroke: '#111111', strokeWidth: 3.0, dashArray: undefined, opacity: 1 };
      case 'pc':
        return { stroke: '#111111', strokeWidth: 2.8, dashArray: '11 4 2.5 4', opacity: 1 };
      case 'control':
        return { stroke: '#1f2937', strokeWidth: 2.2, dashArray: '7 4', opacity: 1 };
      case 'inactive':
      default:
        return {
          stroke: '#94a3b8',
          strokeWidth: isControlLine ? 1.2 : 1.4,
          dashArray: isControlLine ? '3 3' : '2 3',
          opacity: 0.58,
        };
    }
  }

  switch (tone) {
    case 'data':
      return { stroke: 'var(--wire-data)', strokeWidth: 3.2, dashArray: undefined, opacity: 1 };
    case 'control':
      return { stroke: 'var(--wire-control)', strokeWidth: 2.5, dashArray: '7 4', opacity: 1 };
    case 'writeback':
      return { stroke: 'var(--wire-writeback)', strokeWidth: 3.6, dashArray: undefined, opacity: 1 };
    case 'pc':
      return { stroke: 'var(--wire-pc)', strokeWidth: 3.1, dashArray: undefined, opacity: 1 };
    case 'error':
      return { stroke: 'var(--wire-error)', strokeWidth: 3.8, dashArray: '6 3', opacity: 1 };
    case 'inactive':
    default:
      return {
        stroke: isControlLine ? 'var(--wire-ctrl-inactive)' : 'var(--wire-inactive)',
        strokeWidth: isControlLine ? 1.5 : 1.9,
        dashArray: isControlLine ? '4 3' : undefined,
        opacity: 0.65,
      };
  }
}

/**
 * 全面重繪版 圖 4.17 單週期 MIPS 完整資料通道（1440 × 860 寬裕留白構圖）
 * 嚴格保留課本拓樸、接點與 MUX 0/1 腳位：
 * - RegDst MUX：上 0 = [20–16] (rt)、下 1 = [15–11] (rd)
 * - ALUSrc MUX：上 0 = Read data 2、下 1 = Sign-extend
 * - MemtoReg MUX：上 1 = Data Memory Read data、下 0 = ALU result
 * - PCSrc MUX：上 0 = PC + 4、下 1 = Branch target
 */
export const FullDatapathSvg: React.FC<FullDatapathSvgProps> = ({
  id,
  caption = '圖 4.17 含有控制單元的簡單數據通道（課本 p.289）',
  wireTones = {},
  wireLabels = {},
  visibleBadges,
  showValues = false,
  animateFlow = false,
  activeComponents,
  errorComponents = [],
  selectedComponent = null,
  selectedSignal = null,
  bwMode = false,
  onSelectComponent,
  onSelectSignal,
  muxSelections,
}) => {
  const toneOf = (wireId: string): WireTone => wireTones[wireId] ?? DEFAULT_WIRE_TONE;

  const isCompActive = (cid: ComponentId) =>
    !activeComponents || activeComponents.length === 0 || activeComponents.includes(cid);

  const compClass = (cid: ComponentId) => {
    const classes = ['dp-comp'];
    if (errorComponents.includes(cid)) classes.push('dp-comp-error');
    else if (selectedComponent === cid) classes.push('dp-comp-selected');
    else if (isCompActive(cid)) classes.push('dp-comp-active');
    else classes.push('dp-comp-dim');
    return classes.join(' ');
  };

  const markerForTone = (tone: WireTone) => {
    if (bwMode) return tone === 'inactive' ? 'url(#arrow-bw-dim)' : 'url(#arrow-bw)';
    return `url(#arrow-${tone})`;
  };

  const renderWire = (
    wireId: string,
    d: string,
    options?: {
      isControl?: boolean;
      arrowEnd?: boolean;
      signalKey?: ControlSignalKey;
    }
  ) => {
    const isCtrl = options?.isControl ?? false;
    const tone = toneOf(wireId);
    const st = getWireStyle(tone, bwMode, isCtrl);
    const isFocusedSig = options?.signalKey && selectedSignal === options.signalKey;
    const shouldAnimate = animateFlow && !bwMode && tone !== 'inactive' && !isCtrl;

    return (
      <g
        key={wireId}
        className={options?.signalKey ? 'dp-clickable-wire' : undefined}
        onClick={
          options?.signalKey && onSelectSignal
            ? (e) => {
                e.stopPropagation();
                onSelectSignal(options.signalKey!);
              }
            : undefined
        }
      >
        {options?.signalKey && (
          <path d={d} fill="none" stroke="transparent" strokeWidth={14} />
        )}
        <path
          d={d}
          fill="none"
          stroke={st.stroke}
          strokeWidth={isFocusedSig ? st.strokeWidth + 1.6 : st.strokeWidth}
          strokeDasharray={st.dashArray}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={st.opacity}
          markerEnd={options?.arrowEnd ? markerForTone(tone) : undefined}
        />
        {shouldAnimate && (
          <path
            d={d}
            fill="none"
            stroke="#ffffff"
            strokeWidth={1.8}
            strokeDasharray="6 22"
            strokeLinecap="round"
            opacity={0.78}
            className="dp-flow-pulse"
          />
        )}
      </g>
    );
  };

  const renderDot = (cx: number, cy: number, wireId: string, isCtrl = false) => {
    const tone = toneOf(wireId);
    const st = getWireStyle(tone, bwMode, isCtrl);
    return <circle cx={cx} cy={cy} r={5} fill={st.stroke} />;
  };

  const shouldShowBadge = (wireId: string) => {
    if (!showValues || !wireLabels[wireId]) return false;
    if (!visibleBadges) return toneOf(wireId) !== 'inactive';
    return visibleBadges.includes(wireId);
  };

  const renderBadge = (
    wireId: string,
    x: number,
    y: number,
    align: 'start' | 'middle' | 'end' = 'middle'
  ) => {
    if (!shouldShowBadge(wireId)) return null;
    const text = wireLabels[wireId];
    const tone = toneOf(wireId);
    const padX = 8;
    const estWidth = Math.max(58, text.length * 8.2 + padX * 2);
    const rectX = align === 'middle' ? x - estWidth / 2 : align === 'end' ? x - estWidth : x;
    const bg = bwMode
      ? '#ffffff'
      : tone === 'error'
      ? '#fef2f2'
      : tone === 'writeback'
      ? '#f0fdf4'
      : tone === 'pc'
      ? '#f5f3ff'
      : tone === 'control'
      ? '#fff7ed'
      : '#eff6ff';
    const border = bwMode
      ? '#111111'
      : tone === 'error'
      ? '#dc2626'
      : tone === 'writeback'
      ? '#16a34a'
      : tone === 'pc'
      ? '#7c3aed'
      : tone === 'control'
      ? '#ea580c'
      : '#2563eb';

    return (
      <g key={`badge-${wireId}`} className="dp-badge" pointerEvents="none">
        <rect
          x={rectX}
          y={y - 12}
          width={estWidth}
          height={24}
          rx={6}
          fill={bg}
          stroke={border}
          strokeWidth={1.6}
        />
        <text
          x={rectX + estWidth / 2}
          y={y + 4.5}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={700}
          fontFamily="IBM Plex Mono, monospace"
          fill={bwMode ? '#000000' : border}
        >
          {text}
        </text>
      </g>
    );
  };

  const compClick = (cid: ComponentId) =>
    onSelectComponent
      ? (e: React.MouseEvent) => {
          e.stopPropagation();
          onSelectComponent(cid);
        }
      : undefined;

  const ctrlColor = bwMode ? '#111111' : 'var(--svg-ctrl-text)';

  return (
    <svg
      id={id}
      viewBox="0 0 1440 860"
      className={`dp-svg ${bwMode ? 'dp-svg-bw' : ''}`}
      role="img"
      aria-label={caption}
    >
      <defs>
        {(['data', 'control', 'writeback', 'pc', 'error', 'inactive'] as WireTone[]).map((t) => {
          const color =
            t === 'data'
              ? '#2563eb'
              : t === 'control'
              ? '#ea580c'
              : t === 'writeback'
              ? '#16a34a'
              : t === 'pc'
              ? '#7c3aed'
              : t === 'error'
              ? '#dc2626'
              : '#94a3b8';
          return (
            <marker
              key={t}
              id={`arrow-${t}`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill={color} />
            </marker>
          );
        })}
        <marker
          id="arrow-bw"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill="#111111" />
        </marker>
        <marker
          id="arrow-bw-dim"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill="#94a3b8" />
        </marker>
      </defs>

      {/* Clean Background */}
      <rect x={0} y={0} width={1440} height={860} fill="var(--svg-bg)" />

      {/* ================================================================
          1. DATA & PC WIRES (Spacious Orthogonal Routing)
          ================================================================ */}

      {/* PC -> Instruction Memory & PC+4 Adder */}
      {renderWire('pc-to-imem', 'M 108 460 L 154 460', { arrowEnd: true })}
      {renderWire('pc-to-add4', 'M 130 460 L 130 108 L 186 108', { arrowEnd: true })}
      {renderWire('const4-to-add4', 'M 156 164 L 186 164', { arrowEnd: true })}
      {renderDot(130, 460, 'pc-to-imem')}

      {/* PC+4 Adder -> PCSrc MUX (0) & Branch Adder */}
      {renderWire('add4-to-muxpc', 'M 260 136 L 1202 136', { arrowEnd: true })}
      {renderWire('add4-to-addbr', 'M 852 136 L 852 154 L 964 154', { arrowEnd: true })}
      {renderDot(852, 136, 'add4-to-addbr')}

      {/* Branch Adder -> PCSrc MUX (1) */}
      {renderWire('addbr-to-muxpc', 'M 1038 186 L 1202 186', { arrowEnd: true })}

      {/* PCSrc MUX -> Top feedback rail -> PC */}
      {renderWire('muxpc-to-pc', 'M 1242 162 L 1348 162 L 1348 38 L 32 38 L 32 460 L 64 460', {
        arrowEnd: true,
      })}

      {/* Instruction Memory -> Main vertical bus & bit slices */}
      {renderWire('imem-bus', 'M 274 486 L 312 486 M 312 314 L 312 706')}
      {renderDot(312, 486, 'imem-bus')}
      {renderWire('inst-31-26', 'M 312 314 L 434 314', { isControl: true, arrowEnd: true })}
      {renderWire('inst-25-21', 'M 312 460 L 594 460', { arrowEnd: true })}
      {renderDot(312, 460, 'inst-25-21')}
      {renderWire('inst-20-16-reg', 'M 312 500 L 594 500', { arrowEnd: true })}
      {renderDot(312, 500, 'inst-20-16-reg')}
      {renderWire('inst-20-16-mux', 'M 472 500 L 472 522 L 502 522', { arrowEnd: true })}
      {renderDot(472, 500, 'inst-20-16-mux')}
      {renderWire('inst-15-11-mux', 'M 312 562 L 502 562', { arrowEnd: true })}
      {renderDot(312, 562, 'inst-15-11-mux')}
      {renderWire('muxregdst-to-reg', 'M 540 542 L 594 542', { arrowEnd: true })}
      {renderWire('inst-15-0', 'M 312 706 L 628 706', { arrowEnd: true })}
      {renderWire('inst-5-0', 'M 540 706 L 540 770 L 896 770 L 896 710 L 930 710', {
        isControl: true,
        arrowEnd: true,
      })}
      {renderDot(540, 706, 'inst-5-0', true)}

      {/* Registers Read data 1 -> ALU A */}
      {renderWire('rd1-to-alu', 'M 758 474 L 928 474', { arrowEnd: true })}

      {/* Registers Read data 2 -> ALUSrc MUX (0) & Data Memory Write data */}
      {renderWire('rd2-to-muxalu', 'M 758 552 L 830 552', { arrowEnd: true })}
      {renderWire('rd2-to-dmem', 'M 796 552 L 796 632 L 1118 632', { arrowEnd: true })}
      {renderDot(796, 552, 'rd2-to-dmem')}

      {/* Sign-extend -> ALUSrc MUX (1) & Shift left 2 */}
      {renderWire('sext-to-muxalu', 'M 724 706 L 774 706 L 774 596 L 830 596', { arrowEnd: true })}
      {renderWire('sext-to-sl2', 'M 774 596 L 774 228 L 850 228', { arrowEnd: true })}
      {renderDot(774, 596, 'sext-to-sl2')}

      {/* Shift left 2 -> Branch Adder */}
      {renderWire('sl2-to-addbr', 'M 922 220 L 964 220', { arrowEnd: true })}

      {/* ALUSrc MUX -> ALU B */}
      {renderWire('muxalu-to-alu', 'M 868 574 L 928 574', { arrowEnd: true })}

      {/* ALU result -> Data Memory Address & MemtoReg MUX (0, BOTTOM!) */}
      {renderWire('alu-to-dmem', 'M 1024 554 L 1118 554', { arrowEnd: true })}
      {renderWire('alu-to-muxmem', 'M 1072 554 L 1072 694 L 1266 694 L 1266 602 L 1290 602', {
        arrowEnd: true,
      })}
      {renderDot(1072, 554, 'alu-to-muxmem')}

      {/* Data Memory Read data -> MemtoReg MUX (1, TOP!) */}
      {renderWire('dmem-to-muxmem', 'M 1244 556 L 1290 556', { arrowEnd: true })}

      {/* MemtoReg MUX -> Bottom feedback rail -> Registers Write data */}
      {renderWire(
        'muxmem-to-reg',
        'M 1328 578 L 1388 578 L 1388 806 L 566 806 L 566 590 L 594 590',
        { arrowEnd: true }
      )}

      {/* ================================================================
          2. CONTROL SIGNAL WIRES (Spaced 22px apart, zero text collision)
          ================================================================ */}
      {/* 1. RegDst -> loops cleanly over Control & drops at x=416 (well right of [31-26] label!) */}
      {renderWire(
        'ctrl-regdst',
        'M 514 236 L 534 236 L 534 194 L 414 194 L 414 434 L 521 434 L 521 502',
        { isControl: true, arrowEnd: true, signalKey: 'RegDst' }
      )}
      {/* 2. Branch -> AND Gate top input */}
      {renderWire('ctrl-branch', 'M 520 258 L 1114 258 L 1114 274', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'Branch',
      })}
      {/* 3. MemRead -> around Data Memory bottom */}
      {renderWire('ctrl-memread', 'M 522 280 L 1094 280 L 1094 718 L 1181 718 L 1181 668', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'MemRead',
      })}
      {/* 4. MemtoReg -> MemtoReg MUX top */}
      {renderWire('ctrl-memtoreg', 'M 522 302 L 1309 302 L 1309 536', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'MemtoReg',
      })}
      {/* 5. ALUOp (2-bit) -> ALU Control bottom */}
      {renderWire('ctrl-aluop', 'M 522 324 L 1040 324 L 1040 756 L 976 756 L 976 740', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'ALUOp',
      })}
      {/* 6. MemWrite -> Data Memory top */}
      {renderWire('ctrl-memwrite', 'M 520 346 L 1181 346 L 1181 512', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'MemWrite',
      })}
      {/* 7. ALUSrc -> ALUSrc MUX top */}
      {renderWire('ctrl-alusrc', 'M 516 368 L 849 368 L 849 532', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'ALUSrc',
      })}
      {/* 8. RegWrite -> Registers top */}
      {renderWire('ctrl-regwrite', 'M 508 390 L 676 390 L 676 416', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'RegWrite',
      })}
      {/* ALU Control (4-bit) -> ALU */}
      {renderWire('aluctrl-to-alu', 'M 976 660 L 976 590', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'ALUControl',
      })}
      {/* ALU Zero -> AND Gate bottom */}
      {renderWire('alu-zero', 'M 1024 492 L 1058 492 L 1058 296 L 1114 296', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'Zero',
      })}
      {/* AND Gate (PCSrc) -> PCSrc MUX bottom */}
      {renderWire('and-pcsrc', 'M 1168 285 L 1222 285 L 1222 216', {
        isControl: true,
        arrowEnd: true,
        signalKey: 'PCSrc',
      })}

      {/* Bus width slash ticks */}
      <g stroke="var(--svg-ink)" strokeWidth={1.6} opacity={0.85}>
        <line x1={600} y1={699} x2={610} y2={713} />
        <line x1={740} y1={699} x2={750} y2={713} />
        <line x1={1033} y1={630} x2={1047} y2={620} />
        <line x1={969} y1={634} x2={983} y2={624} />
      </g>
      <text x={596} y={692} fontSize={12.5} fontWeight={700} fill="var(--svg-ink)">16</text>
      <text x={738} y={692} fontSize={12.5} fontWeight={700} fill="var(--svg-ink)">32</text>
      <text x={1050} y={630} fontSize={12} fontWeight={700} fill={ctrlColor}>2</text>
      <text x={988} y={634} fontSize={12} fontWeight={700} fill={ctrlColor}>4</text>

      {/* ================================================================
          3. HARDWARE COMPONENTS (Clean modern proportions & readable fonts)
          ================================================================ */}

      {/* PC */}
      <g className={compClass('pc')} onClick={compClick('pc')}>
        <rect x={64} y={414} width={44} height={92} rx={6} className="dp-box" />
        <text x={86} y={466} textAnchor="middle" fontSize={15} fontWeight={700} className="dp-title">
          PC
        </text>
      </g>

      {/* Constant 4 */}
      <text x={148} y={170} textAnchor="end" fontSize={16} fontWeight={700} fill="var(--svg-ink)">
        4
      </text>

      {/* PC + 4 Adder */}
      <g className={compClass('add-pc4')} onClick={compClick('add-pc4')}>
        <polygon
          points="186,80 260,114 260,158 186,192 186,150 206,136 186,122"
          className="dp-box"
        />
        <text x={228} y={134} textAnchor="middle" fontSize={14} fontWeight={700} className="dp-title">
          Add
        </text>
        <text x={228} y={151} textAnchor="middle" fontSize={11.5} className="dp-sub">
          加法器
        </text>
      </g>

      {/* Instruction Memory */}
      <g className={compClass('inst-mem')} onClick={compClick('inst-mem')}>
        <rect x={154} y={414} width={124} height={152} rx={8} className="dp-box" />
        <text x={163} y={438} fontSize={11.5} className="dp-port">Read</text>
        <text x={163} y={456} fontSize={11.5} className="dp-port">address</text>
        <text x={269} y={484} textAnchor="end" fontSize={11.5} className="dp-port">Instruction</text>
        <text x={269} y={502} textAnchor="end" fontSize={11.5} className="dp-port">[31–0]</text>
        <text x={216} y={536} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-title">
          Instruction
        </text>
        <text x={216} y={555} textAnchor="middle" fontSize={12.5} fontWeight={600} className="dp-sub">
          memory
        </text>
      </g>

      {/* Control Unit Oval */}
      <g className={compClass('control')} onClick={compClick('control')}>
        <ellipse cx={478} cy={314} rx={44} ry={94} className="dp-ctrl-box" />
        <text x={478} y={306} textAnchor="middle" fontSize={15} fontWeight={700} className="dp-ctrl-title">
          Control
        </text>
        <text x={478} y={330} textAnchor="middle" fontSize={12.5} className="dp-ctrl-sub">
          控制單元
        </text>
      </g>

      {/* RegDst MUX (0 top = rt [20–16], 1 bottom = rd [15–11]) */}
      <g className={compClass('mux-regdst')} onClick={compClick('mux-regdst')}>
        <rect x={500} y={502} width={44} height={82} rx={22} className="dp-mux" />
        <text
          x={513}
          y={527}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={muxSelections?.RegDst === 0 ? 800 : 700}
          className={muxSelections?.RegDst === 0 ? 'dp-mux-pin-active' : 'dp-port'}
        >
          0
        </text>
        <text
          x={513}
          y={567}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={muxSelections?.RegDst === 1 ? 800 : 700}
          className={muxSelections?.RegDst === 1 ? 'dp-mux-pin-active' : 'dp-port'}
        >
          1
        </text>
        <text
          x={533}
          y={544}
          textAnchor="middle"
          fontSize={10.5}
          fontWeight={700}
          className="dp-title"
          transform="rotate(-90 533 544)"
        >
          MUX
        </text>
      </g>

      {/* Registers (Register File) */}
      <g className={compClass('registers')} onClick={compClick('registers')}>
        <rect x={594} y={416} width={168} height={200} rx={8} className="dp-box" />
        <text x={678} y={438} textAnchor="middle" fontSize={13.5} fontWeight={700} className="dp-title">
          Registers（暫存器）
        </text>
        <text x={604} y={468} fontSize={11.5} className="dp-port">Read reg 1</text>
        <text x={604} y={506} fontSize={11.5} className="dp-port">Read reg 2</text>
        <text x={604} y={547} fontSize={11.5} className="dp-port">Write reg</text>
        <text x={604} y={595} fontSize={11.5} className="dp-port">Write data</text>
        <text x={754} y={482} textAnchor="end" fontSize={11.5} className="dp-port">Read data 1</text>
        <text x={754} y={557} textAnchor="end" fontSize={11.5} className="dp-port">Read data 2</text>
      </g>

      {/* Sign-extend Oval */}
      <g className={compClass('sign-extend')} onClick={compClick('sign-extend')}>
        <ellipse cx={676} cy={708} rx={52} ry={46} className="dp-box" />
        <text x={676} y={690} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-title">
          Sign-
        </text>
        <text x={676} y={712} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-title">
          extend
        </text>
        <text x={676} y={734} textAnchor="middle" fontSize={11} className="dp-sub">
          符號延伸
        </text>
      </g>

      {/* Shift left 2 Oval */}
      <g className={compClass('shift-left-2')} onClick={compClick('shift-left-2')}>
        <ellipse cx={886} cy={224} rx={38} ry={40} className="dp-box" />
        <text x={886} y={214} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-title">
          Shift
        </text>
        <text x={886} y={238} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-title">
          left 2
        </text>
      </g>

      {/* Branch Adder */}
      <g className={compClass('add-branch')} onClick={compClick('add-branch')}>
        <polygon
          points="964,128 1038,162 1038,210 964,244 964,200 984,186 964,172"
          className="dp-box"
        />
        <text x={1006} y={177} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-title">
          Add
        </text>
        <text x={1008} y={199} textAnchor="middle" fontSize={10} className="dp-sub">
          ALU result
        </text>
      </g>

      {/* ALUSrc MUX (0 top = Read data 2, 1 bottom = Sign-extend) */}
      <g className={compClass('mux-alusrc')} onClick={compClick('mux-alusrc')}>
        <rect x={828} y={532} width={44} height={84} rx={22} className="dp-mux" />
        <text
          x={841}
          y={557}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={muxSelections?.ALUSrc === 0 ? 800 : 700}
          className={muxSelections?.ALUSrc === 0 ? 'dp-mux-pin-active' : 'dp-port'}
        >
          0
        </text>
        <text
          x={841}
          y={601}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={muxSelections?.ALUSrc === 1 ? 800 : 700}
          className={muxSelections?.ALUSrc === 1 ? 'dp-mux-pin-active' : 'dp-port'}
        >
          1
        </text>
        <text
          x={861}
          y={576}
          textAnchor="middle"
          fontSize={10.5}
          fontWeight={700}
          className="dp-title"
          transform="rotate(-90 861 576)"
        >
          MUX
        </text>
      </g>

      {/* Main ALU */}
      <g className={compClass('alu')} onClick={compClick('alu')}>
        <polygon
          points="928,450 1024,488 1024,574 928,612 928,550 952,531 928,512"
          className="dp-box"
        />
        <text x={968} y={532} textAnchor="middle" fontSize={16} fontWeight={700} className="dp-title">
          ALU
        </text>
        <text
          x={1016}
          y={498}
          textAnchor="end"
          fontSize={12}
          fontWeight={700}
          className="dp-port dp-clickable-port"
          onClick={compClick('zero')}
        >
          Zero
        </text>
        <text x={1016} y={544} textAnchor="end" fontSize={11} className="dp-port">ALU</text>
        <text x={1016} y={565} textAnchor="end" fontSize={11} className="dp-port">result</text>
      </g>

      {/* ALU Control Oval */}
      <g className={compClass('alu-control')} onClick={compClick('alu-control')}>
        <ellipse cx={976} cy={700} rx={48} ry={42} className="dp-ctrl-box" />
        <text x={976} y={690} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-ctrl-title">
          ALU
        </text>
        <text x={976} y={714} textAnchor="middle" fontSize={13} fontWeight={700} className="dp-ctrl-title">
          control
        </text>
      </g>

      {/* Branch AND Gate */}
      <g className={compClass('and-gate')} onClick={compClick('and-gate')}>
        <path
          d="M 1114 262 L 1144 262 A 23 23 0 0 1 1144 308 L 1114 308 Z"
          className="dp-ctrl-box"
        />
        <text x={1138} y={290} textAnchor="middle" fontSize={11.5} fontWeight={700} className="dp-ctrl-title">
          AND
        </text>
      </g>

      {/* PCSrc MUX (0 top = PC+4, 1 bottom = Branch target) */}
      <g className={compClass('mux-pcsrc')} onClick={compClick('mux-pcsrc')}>
        <rect x={1200} y={114} width={46} height={102} rx={23} className="dp-mux" />
        <text
          x={1214}
          y={141}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={muxSelections?.PCSrc === 0 ? 800 : 700}
          className={muxSelections?.PCSrc === 0 ? 'dp-mux-pin-active' : 'dp-port'}
        >
          0
        </text>
        <text
          x={1214}
          y={191}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={muxSelections?.PCSrc === 1 ? 800 : 700}
          className={muxSelections?.PCSrc === 1 ? 'dp-mux-pin-active' : 'dp-port'}
        >
          1
        </text>
        <text
          x={1234}
          y={166}
          textAnchor="middle"
          fontSize={11}
          fontWeight={700}
          className="dp-title"
          transform="rotate(-90 1234 166)"
        >
          MUX
        </text>
      </g>

      {/* Data Memory */}
      <g className={compClass('data-mem')} onClick={compClick('data-mem')}>
        <rect x={1118} y={512} width={126} height={156} rx={8} className="dp-box" />
        <text x={1127} y={554} fontSize={11.5} className="dp-port">Address</text>
        <text x={1127} y={626} fontSize={11.5} className="dp-port">Write</text>
        <text x={1127} y={646} fontSize={11.5} className="dp-port">data</text>
        <text x={1235} y={544} textAnchor="end" fontSize={11.5} className="dp-port">Read</text>
        <text x={1235} y={564} textAnchor="end" fontSize={11.5} className="dp-port">data</text>
        <text x={1181} y={584} textAnchor="middle" fontSize={13.5} fontWeight={700} className="dp-title">
          Data
        </text>
        <text x={1181} y={604} textAnchor="middle" fontSize={13} fontWeight={600} className="dp-sub">
          memory
        </text>
      </g>

      {/* MemtoReg MUX (CRITICAL TEXTBOOK ORDER: TOP = 1 Read data, BOTTOM = 0 ALU result!) */}
      <g className={compClass('mux-memtoreg')} onClick={compClick('mux-memtoreg')}>
        <rect x={1288} y={536} width={44} height={86} rx={22} className="dp-mux" />
        <text
          x={1301}
          y={561}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={muxSelections?.MemtoReg === 1 ? 800 : 700}
          className={muxSelections?.MemtoReg === 1 ? 'dp-mux-pin-active' : 'dp-port'}
        >
          1
        </text>
        <text
          x={1301}
          y={607}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={muxSelections?.MemtoReg === 0 ? 800 : 700}
          className={muxSelections?.MemtoReg === 0 ? 'dp-mux-pin-active' : 'dp-port'}
        >
          0
        </text>
        <text
          x={1321}
          y={580}
          textAnchor="middle"
          fontSize={10.5}
          fontWeight={700}
          className="dp-title"
          transform="rotate(-90 1321 580)"
        >
          MUX
        </text>
      </g>

      {/* ================================================================
          4. TEXT LABELS (Clean halo & spacious lanes — zero overlap!)
          ================================================================ */}
      <g
        fontSize={12}
        fontWeight={500}
        fontFamily="IBM Plex Mono, Noto Sans TC, sans-serif"
        fill="var(--svg-ink)"
        className="dp-label-halo"
      >
        <text x={320} y={288}>Instruction</text>
        <text x={320} y={308}>[31–26]</text>
        <text x={320} y={452}>Instr [25–21]</text>
        <text x={320} y={492}>Instr [20–16]</text>
        <text x={320} y={554}>Instr [15–11]</text>
        <text x={320} y={698}>Instruction [15–0]</text>
        <text x={556} y={762}>Instruction [5–0]</text>
      </g>

      {/* Control Signal Names stacked in dedicated clear lane x=540..625 */}
      <g
        fontSize={12.5}
        fontWeight={700}
        fontFamily="IBM Plex Mono, sans-serif"
        fill={ctrlColor}
        className="dp-label-halo"
      >
        <text x={542} y={232} className="dp-clickable-label" onClick={() => onSelectSignal?.('RegDst')}>
          RegDst
        </text>
        <text x={542} y={254} className="dp-clickable-label" onClick={() => onSelectSignal?.('Branch')}>
          Branch
        </text>
        <text x={542} y={276} className="dp-clickable-label" onClick={() => onSelectSignal?.('MemRead')}>
          MemRead
        </text>
        <text x={542} y={298} className="dp-clickable-label" onClick={() => onSelectSignal?.('MemtoReg')}>
          MemtoReg
        </text>
        <text x={542} y={320} className="dp-clickable-label" onClick={() => onSelectSignal?.('ALUOp')}>
          ALUOp
        </text>
        <text x={542} y={342} className="dp-clickable-label" onClick={() => onSelectSignal?.('MemWrite')}>
          MemWrite
        </text>
        <text x={542} y={364} className="dp-clickable-label" onClick={() => onSelectSignal?.('ALUSrc')}>
          ALUSrc
        </text>
        <text x={542} y={386} className="dp-clickable-label" onClick={() => onSelectSignal?.('RegWrite')}>
          RegWrite
        </text>
        <text x={1178} y={278} className="dp-clickable-label" onClick={() => onSelectSignal?.('PCSrc')}>
          PCSrc
        </text>
        {/* Port reminders at destinations */}
        <text x={1188} y={504} fontSize={11}>MemWrite</text>
        <text x={1188} y={684} fontSize={11}>MemRead</text>
        <text x={684} y={408} fontSize={11}>RegWrite</text>
      </g>

      {/* ================================================================
          5. DYNAMIC VALUE BADGES (Placed in dedicated whitespace pockets)
          ================================================================ */}
      {renderBadge('pc-to-imem', 86, 394)}
      {renderBadge('add4-to-muxpc', 392, 118)}
      {renderBadge('addbr-to-muxpc', 1118, 168)}
      {renderBadge('muxpc-to-pc', 700, 22)}
      {renderBadge('inst-31-26', 362, 336)}
      {renderBadge('inst-25-21', 506, 444)}
      {renderBadge('inst-20-16-reg', 392, 520)}
      {renderBadge('inst-15-11-mux', 392, 584)}
      {renderBadge('muxregdst-to-reg', 520, 608)}
      {renderBadge('inst-15-0', 440, 728)}
      {renderBadge('inst-5-0', 746, 788)}
      {renderBadge('rd1-to-alu', 842, 456)}
      {renderBadge('rd2-to-muxalu', 796, 530)}
      {renderBadge('rd2-to-dmem', 886, 650)}
      {renderBadge('sext-to-muxalu', 724, 652)}
      {renderBadge('sl2-to-addbr', 922, 174)}
      {renderBadge('muxalu-to-alu', 896, 596)}
      {renderBadge('alu-to-dmem', 1072, 534)}
      {renderBadge('alu-to-muxmem', 1170, 738)}
      {renderBadge('dmem-to-muxmem', 1266, 514)}
      {renderBadge('muxmem-to-reg', 980, 822)}
      {renderBadge('ctrl-regdst', 474, 176)}
      {renderBadge('ctrl-branch', 710, 240)}
      {renderBadge('ctrl-memread', 780, 266)}
      {renderBadge('ctrl-memtoreg', 890, 288)}
      {renderBadge('ctrl-aluop', 710, 322)}
      {renderBadge('ctrl-memwrite', 920, 346)}
      {renderBadge('ctrl-alusrc', 740, 370)}
      {renderBadge('ctrl-regwrite', 628, 412)}
      {renderBadge('aluctrl-to-alu', 930, 634)}
      {renderBadge('alu-zero', 1076, 412)}
      {renderBadge('and-pcsrc', 1222, 314)}

      {/* Figure caption footer */}
      <text
        x={28}
        y={848}
        fontSize={13.5}
        fontWeight={600}
        fill="var(--svg-muted)"
        fontFamily="Noto Sans TC, sans-serif"
      >
        {caption}
      </text>
    </svg>
  );
};
