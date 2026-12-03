import React from 'react';
import { SimulationResult } from '../../types/mips';

/**
 * Level 1 & Level 2 Modern Educational SVGs
 * - Crisp large numerals (28–40px)
 * - Clean rounded cards & spacious layout (viewBox 960x320)
 * - Only 2–3 meaningful semantic colors per screen
 * - 100% driven by live SimulationResult (zero hardcoded stale numbers!)
 */

export const Layer1GoalSvg: React.FC<{ sim: SimulationResult }> = ({ sim }) => {
  const { config } = sim;

  if (config.kind === 'add') {
    return (
      <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="add 任務目標">
        <defs>
          <marker id="l1-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
          </marker>
          <marker id="l1-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
          </marker>
        </defs>
        {/* Operand 1 */}
        <rect x={36} y={54} width={200} height={172} rx={20} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.5} />
        <text x={136} y={96} textAnchor="middle" fontSize={18} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{config.rsName}</text>
        <text x={136} y={160} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{sim.readData1}</text>
        <text x={136} y={204} textAnchor="middle" fontSize={15} fill="var(--text-secondary)">第一個數字</text>

        {/* Plus */}
        <text x={276} y={154} textAnchor="middle" fontSize={42} fontWeight={700} fill="var(--text-main)">+</text>

        {/* Operand 2 */}
        <rect x={316} y={54} width={200} height={172} rx={20} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.5} />
        <text x={416} y={96} textAnchor="middle" fontSize={18} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{config.rtName}</text>
        <text x={416} y={160} textAnchor="middle" fontSize={44} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{sim.readData2}</text>
        <text x={416} y={204} textAnchor="middle" fontSize={15} fill="var(--text-secondary)">第二個數字</text>

        {/* Arrow -> Result */}
        <line x1={528} y1={140} x2={658} y2={140} stroke="#16a34a" strokeWidth={4.5} markerEnd="url(#l1-g)" />
        <text x={593} y={124} textAnchor="middle" fontSize={16} fontWeight={700} fill="#15803d">相加並存入</text>

        {/* Destination */}
        <rect x={672} y={44} width={250} height={192} rx={22} fill="#f0fdf4" stroke="#16a34a" strokeWidth={3} />
        <text x={797} y={88} textAnchor="middle" fontSize={20} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">結果存入 {config.rdName}</text>
        <text x={797} y={160} textAnchor="middle" fontSize={50} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">{sim.aluResult}</text>
        <text x={797} y={210} textAnchor="middle" fontSize={16} fill="var(--text-secondary)" fontFamily="IBM Plex Mono, monospace">
          {sim.readData1} + {sim.readData2} = {sim.aluResult}
        </text>
      </svg>
    );
  }

  if (config.kind === 'lw') {
    return (
      <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="lw 任務目標">
        <defs>
          <marker id="l1-lw-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#7c3aed" />
          </marker>
          <marker id="l1-lw-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
          </marker>
        </defs>
        {/* Step 1: Address calculation */}
        <rect x={28} y={48} width={264} height={184} rx={20} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.5} />
        <text x={160} y={84} textAnchor="middle" fontSize={17} fontWeight={700} fill="#1d4ed8">① 先算出要找的門牌位址</text>
        <text x={160} y={134} textAnchor="middle" fontSize={24} fontWeight={700} fill="var(--text-main)" fontFamily="IBM Plex Mono, monospace">
          {sim.readData1} + {sim.signExtendedImm}
        </text>
        <text x={160} y={182} textAnchor="middle" fontSize={36} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">
          = {sim.aluResult}
        </text>
        <text x={160} y={214} textAnchor="middle" fontSize={14.5} fill="var(--text-secondary)">基底 {config.rsName} + 偏移 {sim.signExtendedImm}</text>

        <line x1={296} y1={140} x2={344} y2={140} stroke="#7c3aed" strokeWidth={4} markerEnd="url(#l1-lw-p)" />

        {/* Step 2: Memory Lookup */}
        <rect x={352} y={48} width={274} height={184} rx={20} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={2.5} />
        <text x={489} y={84} textAnchor="middle" fontSize={17} fontWeight={700} fill="#6d28d9">② 去記憶體打開該位址</text>
        <rect x={380} y={104} width={218} height={46} rx={10} fill="#7c3aed" />
        <text x={489} y={134} textAnchor="middle" fontSize={19} fontWeight={700} fill="#ffffff" fontFamily="IBM Plex Mono, monospace">
          Memory[{sim.aluResult}]
        </text>
        <text x={489} y={196} textAnchor="middle" fontSize={38} fontWeight={700} fill="#5b21b6" fontFamily="IBM Plex Mono, monospace">
          裡面存著 {sim.memReadValue ?? 0}
        </text>

        <line x1={630} y1={140} x2={680} y2={140} stroke="#16a34a" strokeWidth={4} markerEnd="url(#l1-lw-g)" />

        {/* Step 3: Save to $t0 */}
        <rect x={688} y={48} width={244} height={184} rx={20} fill="#f0fdf4" stroke="#16a34a" strokeWidth={3} />
        <text x={810} y={88} textAnchor="middle" fontSize={18} fontWeight={700} fill="#15803d">③ 取出並存入 {config.rtName}</text>
        <text x={810} y={158} textAnchor="middle" fontSize={48} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">
          {sim.memReadValue ?? 0}
        </text>
        <text x={810} y={208} textAnchor="middle" fontSize={15} fill="var(--text-secondary)">注意：存入的是資料，不是位址</text>
      </svg>
    );
  }

  if (config.kind === 'sw') {
    return (
      <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="sw 任務目標">
        <defs>
          <marker id="l1-sw-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
          </marker>
          <marker id="l1-sw-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
          </marker>
        </defs>
        {/* Top left: compute target address */}
        <rect x={32} y={24} width={356} height={104} rx={18} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.5} />
        <text x={56} y={56} fontSize={16} fontWeight={700} fill="#1d4ed8">① 決定要「存去哪裡」（目標位址）</text>
        <text x={56} y={100} fontSize={26} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">
          {config.rsName}({sim.readData1}) + {sim.signExtendedImm} = 位址 {sim.aluResult}
        </text>

        {/* Bottom left: data to store */}
        <rect x={32} y={152} width={356} height={104} rx={18} fill="#f0fdf4" stroke="#16a34a" strokeWidth={2.5} />
        <text x={56} y={184} fontSize={16} fontWeight={700} fill="#15803d">② 準備「要存的資料」（來自 {config.rtName}）</text>
        <text x={56} y={228} fontSize={30} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">
          {config.rtName} 裡面的數值 = {sim.readData2}
        </text>

        {/* Converging arrows */}
        <path d="M 392 76 L 548 118" fill="none" stroke="#2563eb" strokeWidth={4} markerEnd="url(#l1-sw-b)" />
        <path d="M 392 204 L 548 168" fill="none" stroke="#16a34a" strokeWidth={4} markerEnd="url(#l1-sw-g)" />

        {/* Right: Data Memory updated */}
        <rect x={558} y={38} width={370} height={204} rx={22} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={3} />
        <text x={743} y={78} textAnchor="middle" fontSize={19} fontWeight={700} fill="#6d28d9">③ 寫入資料記憶體（不改任何暫存器）</text>
        <rect x={594} y={102} width={298} height={54} rx={12} fill="#7c3aed" />
        <text x={743} y={136} textAnchor="middle" fontSize={22} fontWeight={700} fill="#ffffff" fontFamily="IBM Plex Mono, monospace">
          Memory[{sim.aluResult}] ← {sim.readData2}
        </text>
        <text x={743} y={196} textAnchor="middle" fontSize={16} fill="var(--text-secondary)">
          位址與待存資料走的是兩條不同路徑！
        </text>
      </svg>
    );
  }

  // beq
  const equal = sim.zero === 1;
  return (
    <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="beq 任務目標">
      <defs>
        <marker id="l1-eq-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#7c3aed" />
        </marker>
        <marker id="l1-eq-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
        </marker>
      </defs>
      {/* Compare Box */}
      <rect x={28} y={42} width={320} height={196} rx={20} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.5} />
      <text x={188} y={80} textAnchor="middle" fontSize={18} fontWeight={700} fill="#1d4ed8">① 比較兩個暫存器是否相等</text>
      <text x={188} y={142} textAnchor="middle" fontSize={32} fontWeight={700} fill="var(--text-main)" fontFamily="IBM Plex Mono, monospace">
        {config.rsName}({sim.readData1}) {equal ? '==' : '≠'} {config.rtName}({sim.readData2})
      </text>
      <rect x={88} y={172} width={200} height={42} rx={10} fill={equal ? '#16a34a' : '#64748b'} />
      <text x={188} y={199} textAnchor="middle" fontSize={18} fontWeight={700} fill="#ffffff">
        {equal ? '結果：相等（跳躍！）' : '結果：不相等（不跳）'}
      </text>

      {/* Branch Decision Arrows */}
      <path d="M 352 104 L 486 78" fill="none" stroke={equal ? '#7c3aed' : '#cbd5e1'} strokeWidth={equal ? 4.5 : 2.5} markerEnd={equal ? 'url(#l1-eq-p)' : undefined} />
      <path d="M 352 176 L 486 202" fill="none" stroke={!equal ? '#2563eb' : '#cbd5e1'} strokeWidth={!equal ? 4.5 : 2.5} markerEnd={!equal ? 'url(#l1-eq-b)' : undefined} />

      {/* Top Outcome: Branch Taken */}
      <rect x={496} y={24} width={436} height={106} rx={18} fill={equal ? '#f5f3ff' : 'var(--bg-subtle)'} stroke={equal ? '#7c3aed' : 'var(--border)'} strokeWidth={equal ? 3 : 1.5} />
      <text x={522} y={58} fontSize={16} fontWeight={700} fill={equal ? '#6d28d9' : 'var(--text-muted)'}>
        相等 → 跳往分支目標位址（以 PC+4 為基準）
      </text>
      <text x={522} y={102} fontSize={26} fontWeight={700} fill={equal ? '#5b21b6' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">
        {sim.pcPlus4} + ({sim.signExtendedImm} × 4) = {sim.branchTarget}
      </text>

      {/* Bottom Outcome: Not Taken */}
      <rect x={496} y={150} width={436} height={106} rx={18} fill={!equal ? '#eff6ff' : 'var(--bg-subtle)'} stroke={!equal ? '#2563eb' : 'var(--border)'} strokeWidth={!equal ? 3 : 1.5} />
      <text x={522} y={184} fontSize={16} fontWeight={700} fill={!equal ? '#1d4ed8' : 'var(--text-muted)'}>
        不相等 → 照常執行下一條指令（PC + 4）
      </text>
      <text x={522} y={228} fontSize={28} fontWeight={700} fill={!equal ? '#1d4ed8' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">
        Next PC = {sim.pc} + 4 = {sim.pcPlus4}
      </text>
    </svg>
  );
};

export const Layer2DataFlowSvg: React.FC<{ sim: SimulationResult }> = ({ sim }) => {
  const { config } = sim;

  if (config.kind === 'add') {
    return (
      <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="add 資料移動流程">
        <defs>
          <marker id="l2-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
          </marker>
          <marker id="l2-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
          </marker>
        </defs>
        {/* Block 1: Read Regs */}
        <rect x={28} y={34} width={224} height={210} rx={18} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.5} />
        <text x={140} y={70} textAnchor="middle" fontSize={18} fontWeight={700} fill="#1d4ed8">暫存器讀出兩個數字</text>
        <rect x={54} y={92} width={172} height={54} rx={10} fill="#ffffff" stroke="#93c5fd" strokeWidth={2} />
        <text x={140} y={127} textAnchor="middle" fontSize={22} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{config.rsName} → {sim.readData1}</text>
        <rect x={54} y={162} width={172} height={54} rx={10} fill="#ffffff" stroke="#93c5fd" strokeWidth={2} />
        <text x={140} y={197} textAnchor="middle" fontSize={22} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{config.rtName} → {sim.readData2}</text>

        {/* Flow arrows with explicit Data badges */}
        <line x1={254} y1={119} x2={364} y2={119} stroke="#2563eb" strokeWidth={4} markerEnd="url(#l2-b)" />
        <text x={309} y={108} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1d4ed8">資料 {sim.readData1}</text>

        <line x1={254} y1={189} x2={364} y2={189} stroke="#2563eb" strokeWidth={4} markerEnd="url(#l2-b)" />
        <text x={309} y={178} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1d4ed8">資料 {sim.readData2}</text>

        {/* Block 2: Add */}
        <rect x={372} y={64} width={220} height={152} rx={20} fill="var(--bg-surface)" stroke="#1e293b" strokeWidth={2.8} />
        <text x={482} y={114} textAnchor="middle" fontSize={22} fontWeight={700} fill="var(--text-main)">加法運算</text>
        <text x={482} y={160} textAnchor="middle" fontSize={28} fontWeight={700} fill="#2563eb" fontFamily="IBM Plex Mono, monospace">
          {sim.readData1} + {sim.readData2}
        </text>
        <text x={482} y={194} textAnchor="middle" fontSize={15} fill="var(--text-muted)">不需要經過資料記憶體</text>

        {/* Result arrow */}
        <line x1={594} y1={140} x2={702} y2={140} stroke="#16a34a" strokeWidth={4.5} markerEnd="url(#l2-g)" />
        <text x={648} y={126} textAnchor="middle" fontSize={16} fontWeight={700} fill="#15803d">結果 {sim.aluResult}</text>

        {/* Block 3: Write back */}
        <rect x={710} y={54} width={222} height={172} rx={20} fill="#f0fdf4" stroke="#16a34a" strokeWidth={3} />
        <text x={821} y={94} textAnchor="middle" fontSize={18} fontWeight={700} fill="#15803d">寫回暫存器</text>
        <text x={821} y={154} textAnchor="middle" fontSize={36} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">
          {config.rdName} = {sim.aluResult}
        </text>
        <text x={821} y={198} textAnchor="middle" fontSize={15} fill="var(--text-secondary)">同時 PC 更新為 {sim.nextPc}</text>
      </svg>
    );
  }

  if (config.kind === 'lw') {
    return (
      <svg viewBox="0 0 960 280" className="concept-svg" role="img" aria-label="lw 資料與位址移動流程">
        <defs>
          <marker id="l2-lw-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
          </marker>
          <marker id="l2-lw-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#7c3aed" />
          </marker>
          <marker id="l2-lw-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
          </marker>
        </defs>
        <rect x={16} y={44} width={186} height={192} rx={16} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.2} />
        <text x={109} y={80} textAnchor="middle" fontSize={16} fontWeight={700} fill="#1d4ed8">基底與偏移量</text>
        <text x={109} y={128} textAnchor="middle" fontSize={22} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{config.rsName}: {sim.readData1}</text>
        <text x={109} y={174} textAnchor="middle" fontSize={22} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">imm: {sim.signExtendedImm}</text>
        <text x={109} y={214} textAnchor="middle" fontSize={14} fill="var(--text-muted)">先備妥兩個數字</text>

        <line x1={204} y1={140} x2={252} y2={140} stroke="#2563eb" strokeWidth={3.5} markerEnd="url(#l2-lw-b)" />

        <rect x={260} y={64} width={174} height={152} rx={16} fill="var(--bg-surface)" stroke="#1e293b" strokeWidth={2.5} />
        <text x={347} y={104} textAnchor="middle" fontSize={17} fontWeight={700} fill="var(--text-main)">計算位址</text>
        <text x={347} y={152} textAnchor="middle" fontSize={26} fontWeight={700} fill="#2563eb" fontFamily="IBM Plex Mono, monospace">{sim.aluResult}</text>
        <text x={347} y={190} textAnchor="middle" fontSize={14} fill="var(--text-muted)">算出的是「門牌」</text>

        <line x1={436} y1={140} x2={508} y2={140} stroke="#7c3aed" strokeWidth={4} markerEnd="url(#l2-lw-p)" />
        <text x={472} y={124} textAnchor="middle" fontSize={14} fontWeight={700} fill="#6d28d9">位址 {sim.aluResult}</text>

        <rect x={516} y={54} width={186} height={172} rx={16} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={2.5} />
        <text x={609} y={92} textAnchor="middle" fontSize={17} fontWeight={700} fill="#6d28d9">讀取資料記憶體</text>
        <text x={609} y={142} textAnchor="middle" fontSize={18} fontWeight={700} fill="#5b21b6" fontFamily="IBM Plex Mono, monospace">Mem[{sim.aluResult}]</text>
        <text x={609} y={188} textAnchor="middle" fontSize={30} fontWeight={700} fill="#5b21b6" fontFamily="IBM Plex Mono, monospace">→ {sim.memReadValue ?? 0}</text>

        <line x1={704} y1={140} x2={766} y2={140} stroke="#16a34a" strokeWidth={4} markerEnd="url(#l2-lw-g)" />
        <text x={735} y={124} textAnchor="middle" fontSize={14} fontWeight={700} fill="#15803d">資料 {sim.memReadValue ?? 0}</text>

        <rect x={774} y={64} width={170} height={152} rx={16} fill="#f0fdf4" stroke="#16a34a" strokeWidth={2.8} />
        <text x={859} y={104} textAnchor="middle" fontSize={17} fontWeight={700} fill="#15803d">寫回暫存器</text>
        <text x={859} y={156} textAnchor="middle" fontSize={30} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">{config.rtName}={sim.memReadValue ?? 0}</text>
        <text x={859} y={192} textAnchor="middle" fontSize={14} fill="var(--text-secondary)">任務完成</text>
      </svg>
    );
  }

  if (config.kind === 'sw') {
    return (
      <svg viewBox="0 0 960 290" className="concept-svg" role="img" aria-label="sw 雙路徑資料移動圖">
        <defs>
          <marker id="l2-sw-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
          </marker>
          <marker id="l2-sw-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
          </marker>
        </defs>
        {/* Top Path: Address Calculation */}
        <rect x={28} y={24} width={220} height={96} rx={16} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.2} />
        <text x={138} y={56} textAnchor="middle" fontSize={16} fontWeight={700} fill="#1d4ed8">路徑 A：算目標位址</text>
        <text x={138} y={94} textAnchor="middle" fontSize={22} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{sim.readData1} + {sim.signExtendedImm}</text>

        <line x1={250} y1={72} x2={340} y2={72} stroke="#2563eb" strokeWidth={3.5} markerEnd="url(#l2-sw-b)" />

        <rect x={348} y={24} width={186} height={96} rx={16} fill="var(--bg-surface)" stroke="#1e293b" strokeWidth={2.5} />
        <text x={441} y={56} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--text-main)">ALU 加法</text>
        <text x={441} y={96} textAnchor="middle" fontSize={28} fontWeight={700} fill="#2563eb" fontFamily="IBM Plex Mono, monospace">位址 {sim.aluResult}</text>

        <line x1={536} y1={72} x2={658} y2={98} stroke="#2563eb" strokeWidth={4} markerEnd="url(#l2-sw-b)" />
        <text x={596} y={70} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1d4ed8">送進 Address</text>

        {/* Bottom Path: Direct Data Bypass! */}
        <rect x={28} y={168} width={220} height={96} rx={16} fill="#f0fdf4" stroke="#16a34a" strokeWidth={2.5} />
        <text x={138} y={200} textAnchor="middle" fontSize={16} fontWeight={700} fill="#15803d">路徑 B：待寫入資料</text>
        <text x={138} y={238} textAnchor="middle" fontSize={26} fontWeight={700} fill="#15803d" fontFamily="IBM Plex Mono, monospace">{config.rtName} → {sim.readData2}</text>

        <line x1={250} y1={216} x2={658} y2={196} stroke="#16a34a" strokeWidth={4.5} markerEnd="url(#l2-sw-g)" />
        <rect x={356} y={190} width={224} height={34} rx={8} fill="#f0fdf4" stroke="#16a34a" strokeWidth={1.8} />
        <text x={468} y={213} textAnchor="middle" fontSize={15} fontWeight={700} fill="#15803d">繞過 ALU，直達 Write data！</text>

        {/* Right: Data Memory */}
        <rect x={668} y={42} width={264} height={206} rx={20} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={3} />
        <text x={800} y={84} textAnchor="middle" fontSize={20} fontWeight={700} fill="#6d28d9">資料記憶體</text>
        <text x={800} y={128} textAnchor="middle" fontSize={17} fill="var(--text-secondary)" fontFamily="IBM Plex Mono, monospace">Address = {sim.aluResult}</text>
        <text x={800} y={162} textAnchor="middle" fontSize={17} fill="var(--text-secondary)" fontFamily="IBM Plex Mono, monospace">Write data = {sim.readData2}</text>
        <rect x={698} y={184} width={204} height={44} rx={10} fill="#7c3aed" />
        <text x={800} y={212} textAnchor="middle" fontSize={18} fontWeight={700} fill="#ffffff" fontFamily="IBM Plex Mono, monospace">Mem[{sim.aluResult}] = {sim.readData2}</text>
      </svg>
    );
  }

  // beq Layer 2: Parallel Compare & Branch Address calculation
  const equal = sim.zero === 1;
  return (
    <svg viewBox="0 0 960 290" className="concept-svg" role="img" aria-label="beq 兩條並行路徑">
      <defs>
        <marker id="l2-bq-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#7c3aed" />
        </marker>
        <marker id="l2-bq-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
        </marker>
      </defs>
      {/* Top Parallel Path: Branch Target Calculation */}
      <rect x={24} y={20} width={246} height={102} rx={16} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={2.2} />
      <text x={147} y={50} textAnchor="middle" fontSize={15} fontWeight={700} fill="#6d28d9">路徑 A：先算好候選跳躍位址</text>
      <text x={147} y={84} textAnchor="middle" fontSize={20} fontWeight={700} fill="#5b21b6" fontFamily="IBM Plex Mono, monospace">
        位移 {sim.signExtendedImm} × 4 = {sim.shiftedImm}
      </text>
      <text x={147} y={108} textAnchor="middle" fontSize={14} fill="var(--text-muted)">基準 PC + 4 = {sim.pcPlus4}</text>

      <line x1={274} y1={71} x2={370} y2={71} stroke="#7c3aed" strokeWidth={3.5} markerEnd="url(#l2-bq-p)" />

      <rect x={378} y={20} width={236} height={102} rx={16} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={2.5} />
      <text x={496} y={54} textAnchor="middle" fontSize={16} fontWeight={700} fill="#6d28d9">分支目標位址</text>
      <text x={496} y={98} textAnchor="middle" fontSize={30} fontWeight={700} fill="#5b21b6" fontFamily="IBM Plex Mono, monospace">{sim.branchTarget}</text>

      {/* Bottom Parallel Path: Subtract to Compare */}
      <rect x={24} y={164} width={246} height={102} rx={16} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.2} />
      <text x={147} y={196} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1d4ed8">路徑 B：用減法判斷是否相等</text>
      <text x={147} y={238} textAnchor="middle" fontSize={24} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">
        {sim.readData1} − {sim.readData2} = {sim.aluResult}
      </text>

      <line x1={274} y1={215} x2={370} y2={215} stroke="#2563eb" strokeWidth={3.5} markerEnd="url(#l2-bq-b)" />

      <rect x={378} y={164} width={236} height={102} rx={16} fill={equal ? '#f0fdf4' : 'var(--bg-subtle)'} stroke={equal ? '#16a34a' : '#64748b'} strokeWidth={2.5} />
      <text x={496} y={196} textAnchor="middle" fontSize={16} fontWeight={700} fill={equal ? '#15803d' : 'var(--text-secondary)'}>ALU 零旗標 (Zero)</text>
      <text x={496} y={240} textAnchor="middle" fontSize={30} fontWeight={700} fill={equal ? '#15803d' : 'var(--text-main)'} fontFamily="IBM Plex Mono, monospace">
        Zero = {sim.zero}
      </text>

      {/* Final PC Decision */}
      <path d="M 618 71 L 692 126" fill="none" stroke="#7c3aed" strokeWidth={3.5} markerEnd="url(#l2-bq-p)" />
      <path d="M 618 215 L 692 162" fill="none" stroke="#2563eb" strokeWidth={3.5} markerEnd="url(#l2-bq-b)" />

      <rect x={700} y={64} width={234} height={162} rx={20} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={3} />
      <text x={817} y={104} textAnchor="middle" fontSize={18} fontWeight={700} fill="#6d28d9">最終 Next PC</text>
      <text x={817} y={164} textAnchor="middle" fontSize={44} fontWeight={700} fill="#5b21b6" fontFamily="IBM Plex Mono, monospace">{sim.nextPc}</text>
      <text x={817} y={204} textAnchor="middle" fontSize={15} fill="var(--text-secondary)">
        {equal ? '選用分支目標位址' : '選用 PC + 4'}
      </text>
    </svg>
  );
};

/**
 * Interactive Control-Signal Causality Partial Hardware Diagram (Section 8 A/B/C/D/E!)
 * Used in Layer 4 to teach ALUSrc, RegDst, MemtoReg, Don't Care, and Branch+Zero AND Gate!
 */
export const InteractiveAluSrcLabSvg: React.FC<{
  sim: SimulationResult;
  choice: 0 | 1;
  revealSignalName: boolean;
  showControlOrigin: boolean;
}> = ({ sim, choice, revealSignalName, showControlOrigin }) => {
  const { config } = sim;
  const val0 = sim.readData2;
  const val1 = sim.signExtendedImm;
  const picked = choice === 0 ? val0 : val1;
  const result = config.kind === 'beq' ? sim.readData1 - picked : sim.readData1 + picked;
  const isExpected = choice === sim.standardSignals.ALUSrc;

  return (
    <svg viewBox="0 0 960 320" className="concept-svg" role="img" aria-label="ALUSrc 互動因果圖解">
      <defs>
        <marker id="as-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
        </marker>
        <marker id="as-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#ea580c" />
        </marker>
        <marker id="as-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a" />
        </marker>
        <marker id="as-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#dc2626" />
        </marker>
      </defs>

      {/* Optional Control Origin Track (Section 8 Screen D!) */}
      {showControlOrigin && (
        <g>
          <rect x={24} y={14} width={166} height={54} rx={12} fill="#fff7ed" stroke="#ea580c" strokeWidth={2} />
          <text x={107} y={37} textAnchor="middle" fontSize={13} fontWeight={700} fill="#9a3412">指令 opcode</text>
          <text x={107} y={58} textAnchor="middle" fontSize={16} fontWeight={700} fill="#c2410c" fontFamily="IBM Plex Mono, monospace">{sim.opcodeBin}</text>

          <line x1={192} y1={41} x2={242} y2={41} stroke="#ea580c" strokeWidth={3} strokeDasharray="6 4" markerEnd="url(#as-o)" />

          <rect x={250} y={14} width={144} height={54} rx={27} fill="#fff7ed" stroke="#ea580c" strokeWidth={2.5} />
          <text x={322} y={38} textAnchor="middle" fontSize={16} fontWeight={700} fill="#9a3412">Control</text>
          <text x={322} y={56} textAnchor="middle" fontSize={13} fill="#c2410c">主控制單元</text>

          <path d="M 396 41 L 478 41 L 478 122" fill="none" stroke="#ea580c" strokeWidth={3.2} strokeDasharray="6 4" markerEnd="url(#as-o)" />
          <rect x={406} y={14} width={144} height={28} rx={7} fill="#ea580c" />
          <text x={478} y={33} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ffffff" fontFamily="IBM Plex Mono, monospace">
            ALUSrc = {choice}
          </text>
        </g>
      )}

      {/* Simple Control Pill when origin is not yet expanded */}
      {!showControlOrigin && (
        <g>
          <rect x={392} y={34} width={172} height={42} rx={10} fill="#fff7ed" stroke="#ea580c" strokeWidth={2.2} />
          <text x={478} y={61} textAnchor="middle" fontSize={17} fontWeight={700} fill="#c2410c" fontFamily="IBM Plex Mono, monospace">
            {revealSignalName ? `ALUSrc = ${choice}` : `目前選擇 = ${choice}`}
          </text>
          <line x1={478} y1={78} x2={478} y2={122} stroke="#ea580c" strokeWidth={3} strokeDasharray="6 4" markerEnd="url(#as-o)" />
        </g>
      )}

      {/* Input A (Read data 1 -> ALU top) */}
      <rect x={548} y={96} width={120} height={54} rx={12} fill="#eff6ff" stroke="#2563eb" strokeWidth={2} />
      <text x={608} y={118} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1d4ed8">{config.rsName}</text>
      <text x={608} y={142} textAnchor="middle" fontSize={22} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{sim.readData1}</text>
      <line x1={670} y1={123} x2={702} y2={156} stroke="#2563eb" strokeWidth={3.5} markerEnd="url(#as-b)" />

      {/* MUX Input 0: Read data 2 */}
      <rect x={24} y={118} width={256} height={74} rx={16} fill={choice === 0 ? '#eff6ff' : 'var(--bg-subtle)'} stroke={choice === 0 ? '#2563eb' : 'var(--border)'} strokeWidth={choice === 0 ? 3 : 1.5} />
      <text x={152} y={144} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={choice === 0 ? '#1d4ed8' : 'var(--text-muted)'}>
        0 號輸入：暫存器 {config.rtName}
      </text>
      <text x={152} y={180} textAnchor="middle" fontSize={32} fontWeight={700} fill={choice === 0 ? '#1d4ed8' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">
        {val0}
      </text>
      <line x1={282} y1={155} x2={412} y2={155} stroke={choice === 0 ? '#2563eb' : '#cbd5e1'} strokeWidth={choice === 0 ? 4 : 2} markerEnd={choice === 0 ? 'url(#as-b)' : undefined} />

      {/* MUX Input 1: Sign-extend immediate */}
      <rect x={24} y={214} width={256} height={74} rx={16} fill={choice === 1 ? '#eff6ff' : 'var(--bg-subtle)'} stroke={choice === 1 ? '#2563eb' : 'var(--border)'} strokeWidth={choice === 1 ? 3 : 1.5} />
      <text x={152} y={240} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={choice === 1 ? '#1d4ed8' : 'var(--text-muted)'}>
        1 號輸入：符號延伸立即值
      </text>
      <text x={152} y={276} textAnchor="middle" fontSize={32} fontWeight={700} fill={choice === 1 ? '#1d4ed8' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">
        {val1}
      </text>
      <line x1={282} y1={251} x2={412} y2={251} stroke={choice === 1 ? '#2563eb' : '#cbd5e1'} strokeWidth={choice === 1 ? 4 : 2} markerEnd={choice === 1 ? 'url(#as-b)' : undefined} />

      {/* MUX Block */}
      <rect x={420} y={128} width={116} height={154} rx={30} fill="var(--bg-surface)" stroke="#1e293b" strokeWidth={2.8} />
      <text x={442} y={162} fontSize={19} fontWeight={800} fill={choice === 0 ? '#2563eb' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">0</text>
      <text x={442} y={258} fontSize={19} fontWeight={800} fill={choice === 1 ? '#2563eb' : 'var(--text-muted)'} fontFamily="IBM Plex Mono, monospace">1</text>
      <text x={492} y={212} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--text-main)">MUX</text>

      {/* MUX -> ALU */}
      <line x1={538} y1={205} x2={698} y2={205} stroke="#2563eb" strokeWidth={4} markerEnd="url(#as-b)" />
      <rect x={576} y={176} width={78} height={28} rx={7} fill="#eff6ff" stroke="#2563eb" strokeWidth={1.8} />
      <text x={615} y={195} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">{picked}</text>

      {/* ALU Result Card */}
      <rect
        x={708}
        y={114}
        width={228}
        height={164}
        rx={20}
        fill={isExpected ? '#f0fdf4' : '#fef2f2'}
        stroke={isExpected ? '#16a34a' : '#dc2626'}
        strokeWidth={3}
      />
      <text x={822} y={148} textAnchor="middle" fontSize={16} fontWeight={700} fill={isExpected ? '#15803d' : '#b91c1c'}>
        ALU 計算結果（{isExpected ? '正確！' : '算錯了！'}）
      </text>
      <text x={822} y={182} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--text-secondary)" fontFamily="IBM Plex Mono, monospace">
        {sim.readData1} {config.kind === 'beq' ? '−' : '+'} {picked}
      </text>
      <text x={822} y={236} textAnchor="middle" fontSize={40} fontWeight={700} fill={isExpected ? '#15803d' : '#dc2626'} fontFamily="IBM Plex Mono, monospace">
        = {result}
      </text>
      <text x={822} y={266} textAnchor="middle" fontSize={13.5} fill={isExpected ? '#15803d' : '#b91c1c'}>
        {isExpected ? '符合本指令需求' : `標準應算出 ${sim.aluResult}`}
      </text>
    </svg>
  );
};

/**
 * Interactive Branch AND Gate Partial Hardware Diagram for beq Layer 4!
 */
export const InteractiveBranchAndSvg: React.FC<{
  sim: SimulationResult;
  branchBit: 0 | 1;
}> = ({ sim, branchBit }) => {
  const zeroBit = sim.zero;
  const pcSrcBit = branchBit === 1 && zeroBit === 1 ? 1 : 0;
  const chosenPc = pcSrcBit === 1 ? sim.branchTarget : sim.pcPlus4;

  return (
    <svg viewBox="0 0 960 290" className="concept-svg" role="img" aria-label="Branch 與 Zero 經 AND Gate 產生 PCSrc">
      <defs>
        <marker id="ba-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#ea580c" />
        </marker>
        <marker id="ba-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#7c3aed" />
        </marker>
      </defs>

      {/* Top left: Control -> Branch */}
      <rect x={28} y={32} width={270} height={84} rx={16} fill="#fff7ed" stroke="#ea580c" strokeWidth={2.4} />
      <text x={163} y={62} textAnchor="middle" fontSize={15} fontWeight={700} fill="#9a3412">Control 輸出（這是 beq 嗎？）</text>
      <text x={163} y={98} textAnchor="middle" fontSize={26} fontWeight={700} fill="#c2410c" fontFamily="IBM Plex Mono, monospace">Branch = {branchBit}</text>
      <line x1={300} y1={74} x2={394} y2={116} stroke="#ea580c" strokeWidth={3.5} strokeDasharray="6 4" markerEnd="url(#ba-o)" />

      {/* Bottom left: ALU -> Zero */}
      <rect x={28} y={168} width={270} height={84} rx={16} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.4} />
      <text x={163} y={198} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1d4ed8">ALU 減法結果（兩數相等嗎？）</text>
      <text x={163} y={234} textAnchor="middle" fontSize={26} fontWeight={700} fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">Zero = {zeroBit}</text>
      <line x1={300} y1={210} x2={394} y2={166} stroke="#2563eb" strokeWidth={3.5} strokeDasharray="6 4" markerEnd="url(#ba-o)" />

      {/* AND Gate */}
      <path d="M 402 92 L 474 92 A 50 50 0 0 1 474 192 L 402 192 Z" fill="#fff7ed" stroke="#ea580c" strokeWidth={3} />
      <text x={456} y={138} textAnchor="middle" fontSize={22} fontWeight={800} fill="#9a3412">AND</text>
      <text x={456} y={164} textAnchor="middle" fontSize={14} fill="#c2410c">兩者皆 1 才跳</text>

      {/* Output: PCSrc */}
      <line x1={526} y1={142} x2={650} y2={142} stroke="#7c3aed" strokeWidth={4} strokeDasharray="7 4" markerEnd="url(#ba-p)" />
      <rect x={542} y={102} width={104} height={32} rx={8} fill="#7c3aed" />
      <text x={594} y={123} textAnchor="middle" fontSize={15} fontWeight={700} fill="#ffffff" fontFamily="IBM Plex Mono, monospace">PCSrc = {pcSrcBit}</text>

      {/* Right: PC MUX outcome */}
      <rect x={660} y={48} width={272} height={192} rx={20} fill="#f5f3ff" stroke="#7c3aed" strokeWidth={3} />
      <text x={796} y={84} textAnchor="middle" fontSize={17} fontWeight={700} fill="#6d28d9">PC MUX 最終選擇</text>
      <text x={796} y={146} textAnchor="middle" fontSize={44} fontWeight={700} fill="#5b21b6" fontFamily="IBM Plex Mono, monospace">{chosenPc}</text>
      <text x={796} y={186} textAnchor="middle" fontSize={16} fontWeight={700} fill={pcSrcBit === 1 ? '#15803d' : '#1d4ed8'}>
        {pcSrcBit === 1 ? '選擇 1：跳往分支目標位址' : '選擇 0：照常執行 PC + 4'}
      </text>
      <text x={796} y={216} textAnchor="middle" fontSize={14} fill="var(--text-muted)">
        PCSrc = {branchBit} AND {zeroBit} = {pcSrcBit}
      </text>
    </svg>
  );
};
