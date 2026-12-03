export type InstructionKind = 'add' | 'lw' | 'sw' | 'beq';

export type BitValue = 0 | 1;
export type StandardBit = 0 | 1 | 'X';
export type ALUOpCode = '00' | '01' | '10';
export type ALUControlCode = '0000' | '0001' | '0010' | '0110' | '0111' | '1100';

export type TopLevelSection = 'beginner' | 'advanced' | 'print';

export type AppMode =
  | 'guide'
  | 'components'
  | 'architecture'
  | 'lab'
  | 'quiz';

export type ArchitectureLayer =
  | 'all'
  | 'data'
  | 'control'
  | 'pc'
  | 'register'
  | 'memory'
  | 'alu-control';

export type EvolutionFigureId =
  | 'fig4.2'
  | 'fig4.11'
  | 'fig4.15'
  | 'fig4.17'
  | 'fig4.24';

export type ComponentId =
  | 'pc'
  | 'inst-mem'
  | 'registers'
  | 'alu'
  | 'data-mem'
  | 'mux-regdst'
  | 'mux-alusrc'
  | 'mux-memtoreg'
  | 'mux-pcsrc'
  | 'sign-extend'
  | 'shift-left-2'
  | 'add-pc4'
  | 'add-branch'
  | 'control'
  | 'alu-control'
  | 'and-gate'
  | 'zero';

export type ComponentGroupKey =
  | 'pc'
  | 'inst-mem'
  | 'registers'
  | 'alu'
  | 'data-mem'
  | 'mux'
  | 'sign-extend'
  | 'shift-left-2'
  | 'adder'
  | 'control'
  | 'alu-control'
  | 'and-gate'
  | 'zero';

export type ControlSignalKey =
  | 'RegDst'
  | 'ALUSrc'
  | 'MemtoReg'
  | 'RegWrite'
  | 'MemRead'
  | 'MemWrite'
  | 'Branch'
  | 'ALUOp'
  | 'ALUControl'
  | 'Zero'
  | 'PCSrc';

export type WireTone = 'data' | 'control' | 'writeback' | 'pc' | 'error' | 'inactive';

export interface StandardControlSignals {
  RegDst: StandardBit;
  ALUSrc: BitValue;
  MemtoReg: StandardBit;
  RegWrite: BitValue;
  MemRead: BitValue;
  MemWrite: BitValue;
  Branch: BitValue;
  ALUOp: ALUOpCode;
}

export interface ActualControlSignals {
  RegDst: BitValue;
  ALUSrc: BitValue;
  MemtoReg: BitValue;
  RegWrite: BitValue;
  MemRead: BitValue;
  MemWrite: BitValue;
  Branch: BitValue;
  ALUOp: ALUOpCode;
}

export interface MachineCodeField {
  label: string;
  bits: string;
  binary: string;
  decimal: number;
  meaning: string;
}

export interface InstructionConfig {
  kind: InstructionKind;
  name: string;
  assembly: string;
  purpose: string;
  format: 'R' | 'I';
  opcode: number;
  rs: number;
  rt: number;
  rd: number;
  shamt: number;
  funct: number;
  immediate: number; // signed 16-bit for lw/sw/beq
  rsName: string;
  rtName: string;
  rdName: string;
  initialPc: number;
  initialRegisters: Record<string, number>;
  initialMemory: Record<number, number>;
}

export interface SimulationAnomaly {
  signal: keyof ActualControlSignals | 'hardware';
  expected: StandardBit | ALUOpCode | string;
  actual: BitValue | ALUOpCode | string;
  severity: 'error' | 'warning' | 'info';
  title: string;
  detail: string;
  affectedWires: string[];
  affectedComponents: ComponentId[];
}

export interface SimulationResult {
  config: InstructionConfig;
  signals: ActualControlSignals;
  standardSignals: StandardControlSignals;
  // Decoded instruction fields
  opcodeBin: string;
  functBin: string;
  // Data values along datapath
  pc: number;
  pcPlus4: number;
  readReg1Num: number;
  readReg2Num: number;
  writeRegNum: number;
  readData1: number;
  readData2: number;
  signExtendedImm: number;
  shiftedImm: number;
  branchTarget: number;
  aluInputA: number;
  aluInputB: number;
  aluControlCode: ALUControlCode;
  aluOperationName: string;
  aluResult: number;
  hasSignedOverflow: boolean;
  zero: BitValue;
  pcSrc: BitValue;
  nextPc: number;
  memReadValue: number | null;
  memAddressAligned: boolean;
  memAddressValid: boolean;
  zeroRegWriteBlocked: boolean;
  writeBackData: number;
  // Resulting architectural state
  registersAfter: Record<string, number>;
  memoryAfter: Record<number, number>;
  writtenRegister: { name: string; num: number; oldValue: number; newValue: number } | null;
  writtenMemory: { address: number; oldValue: number | null; newValue: number } | null;
  // Correctness & Fault Diagnosis
  isCorrectResult: boolean;
  anomalies: SimulationAnomaly[];
  warnings: string[];
  summaryVerdict: string;
  // Wire states & values for SVG
  wireTones: Record<string, WireTone>;
  wireLabels: Record<string, string>;
  activeComponents: ComponentId[];
  errorComponents: ComponentId[];
}

export interface GuidedStep {
  id: string;
  title: string;
  phase: 'fetch' | 'decode' | 'execute' | 'memory' | 'writeback' | 'pc-update';
  description: string;
  hardwareNote: string;
  keyQuestion?: string;
  keyAnswer?: string;
  highlightComponents: ComponentId[];
  highlightWires: Record<string, WireTone>;
  focusSignals: ControlSignalKey[];
  valueBadges: string[];
}

export interface ComponentInfo {
  id: ComponentGroupKey;
  canvasIds: ComponentId[];
  englishName: string;
  chineseName: string;
  category: 'state' | 'combinational' | 'control' | 'signal';
  whyNeeded: string;
  inputs: string;
  dataSource: string;
  operation: string;
  destination: string;
  usedBy: InstructionKind[];
  usedByNote: string;
  textbookRef: string;
}

export interface ControlSignalInfo {
  key: ControlSignalKey;
  englishName: string;
  chineseName: string;
  category: 'main-control' | 'alu-control' | 'derived';
  bitWidth: string;
  source: string;
  destination: string;
  meaning0: string;
  meaning1: string;
  dontCareNote?: string;
  byInstruction: Record<
    InstructionKind,
    {
      value: string;
      why: string;
      wrongImpact: string;
    }
  >;
  textbookRef: string;
}

export interface ExamQuestion {
  id: string;
  title: string;
  difficulty: '基礎' | '核心' | '進階';
  instruction: InstructionConfig;
  promptNote: string;
  expectedPathOptions: { id: string; label: string }[];
  correctPathIds: string[];
}
