import {
  ActualControlSignals,
  ALUControlCode,
  ALUOpCode,
  BitValue,
  ComponentId,
  InstructionConfig,
  InstructionKind,
  MachineCodeField,
  SimulationAnomaly,
  SimulationResult,
  StandardControlSignals,
  WireTone,
} from '../types/mips';

export const SIMULATION_LIMITATIONS: string[] = [
  '本模擬器對應課本第 4 章（p.266–297）基本單週期 MIPS 資料通道，刻意省略例外處理（Exception / Overflow Trap）與硬體中斷機制（課本於 p.277 明記將於 4.10 節另行探討）。',
  '當 add 發生 32 位元有號溢位，或 lw/sw 算出非 4 位元組對齊（address % 4 ≠ 0）或負位址時，系統會清楚發出警告並標示模擬限制，不觸發真實作業系統例外跳轉。',
  '$zero（0 號暫存器）依 MIPS 規格硬體鎖死為 0，即使 RegWrite = 1 寫入 0 號暫存器，其值仍維持 0 不變。',
  '課本本章採非延遲分支（non-delayed branch，p.280），分支成立時於下一時脈直接跳往 Branch Target。',
];

export const REGISTER_NUM_TO_NAME: Record<number, string> = {
  0: '$zero',
  8: '$t0',
  9: '$t1',
  10: '$t2',
  11: '$t3',
  16: '$s0',
  17: '$s1',
  18: '$s2',
  19: '$s3',
};

export function regNameFromNum(num: number): string {
  return REGISTER_NUM_TO_NAME[num] ?? `$${num}`;
}

export function toBin(value: number, bits: number): string {
  const mask = (1 << bits) - 1;
  const unsigned = value & mask;
  return unsigned.toString(2).padStart(bits, '0');
}

export function toSigned16(val: number): number {
  const v = ((val % 65536) + 65536) % 65536;
  return v >= 32768 ? v - 65536 : v;
}

export function toSigned32(val: number): number {
  return val | 0;
}

export function checkAddSignedOverflow32(a: number, b: number): boolean {
  const a32 = toSigned32(a);
  const b32 = toSigned32(b);
  const sum32 = (a32 + b32) | 0;
  return (a32 > 0 && b32 > 0 && sum32 < 0) || (a32 < 0 && b32 < 0 && sum32 >= 0);
}

export function checkSubSignedOverflow32(a: number, b: number): boolean {
  const a32 = toSigned32(a);
  const b32 = toSigned32(b);
  const diff32 = (a32 - b32) | 0;
  return (a32 > 0 && b32 < 0 && diff32 < 0) || (a32 < 0 && b32 > 0 && diff32 >= 0);
}

export function getStandardControlSignals(kind: InstructionKind): StandardControlSignals {
  switch (kind) {
    case 'add':
      return {
        RegDst: 1,
        ALUSrc: 0,
        MemtoReg: 0,
        RegWrite: 1,
        MemRead: 0,
        MemWrite: 0,
        Branch: 0,
        ALUOp: '10',
      };
    case 'lw':
      return {
        RegDst: 0,
        ALUSrc: 1,
        MemtoReg: 1,
        RegWrite: 1,
        MemRead: 1,
        MemWrite: 0,
        Branch: 0,
        ALUOp: '00',
      };
    case 'sw':
      return {
        RegDst: 'X',
        ALUSrc: 1,
        MemtoReg: 'X',
        RegWrite: 0,
        MemRead: 0,
        MemWrite: 1,
        Branch: 0,
        ALUOp: '00',
      };
    case 'beq':
      return {
        RegDst: 'X',
        ALUSrc: 0,
        MemtoReg: 'X',
        RegWrite: 0,
        MemRead: 0,
        MemWrite: 0,
        Branch: 1,
        ALUOp: '01',
      };
  }
}

export function standardToActualSignals(
  std: StandardControlSignals,
  dontCareDefaults: { RegDst?: BitValue; MemtoReg?: BitValue } = {}
): ActualControlSignals {
  return {
    RegDst: std.RegDst === 'X' ? (dontCareDefaults.RegDst ?? 0) : std.RegDst,
    ALUSrc: std.ALUSrc,
    MemtoReg: std.MemtoReg === 'X' ? (dontCareDefaults.MemtoReg ?? 0) : std.MemtoReg,
    RegWrite: std.RegWrite,
    MemRead: std.MemRead,
    MemWrite: std.MemWrite,
    Branch: std.Branch,
    ALUOp: std.ALUOp,
  };
}

export function decodeALUControl(
  aluOp: ALUOpCode,
  funct6Bit: number
): { code: ALUControlCode; name: string } {
  if (aluOp === '00') {
    return { code: '0010', name: 'ADD（加法）' };
  }
  if (aluOp === '01') {
    return { code: '0110', name: 'SUB（減法）' };
  }
  // ALUOp === '10': decode from funct[3:0] per Fig 4.13 (p.285)
  const low4 = funct6Bit & 0b1111;
  switch (low4) {
    case 0b0000:
      return { code: '0010', name: 'ADD（加法）' };
    case 0b0010:
      return { code: '0110', name: 'SUB（減法）' };
    case 0b0100:
      return { code: '0000', name: 'AND（位元及）' };
    case 0b0101:
      return { code: '0001', name: 'OR（位元或）' };
    case 0b1010:
      return { code: '0111', name: 'SLT（小於則設 1）' };
    default:
      return { code: '0010', name: '未定義 funct（模擬預設 ADD）' };
  }
}

export function executeALU(code: ALUControlCode, a: number, b: number): number {
  const a32 = toSigned32(a);
  const b32 = toSigned32(b);
  switch (code) {
    case '0000':
      return a32 & b32;
    case '0001':
      return a32 | b32;
    case '0010':
      return (a32 + b32) | 0;
    case '0110':
      return (a32 - b32) | 0;
    case '0111':
      return a32 < b32 ? 1 : 0;
    case '1100':
      return ~(a32 | b32);
  }
}

export function encodeMachineCodeFields(config: InstructionConfig): MachineCodeField[] {
  if (config.format === 'R') {
    return [
      {
        label: 'op',
        bits: '31:26',
        binary: toBin(config.opcode, 6),
        decimal: config.opcode,
        meaning: 'R-type = 000000',
      },
      {
        label: 'rs',
        bits: '25:21',
        binary: toBin(config.rs, 5),
        decimal: config.rs,
        meaning: `來源 1 (${config.rsName})`,
      },
      {
        label: 'rt',
        bits: '20:16',
        binary: toBin(config.rt, 5),
        decimal: config.rt,
        meaning: `來源 2 (${config.rtName})`,
      },
      {
        label: 'rd',
        bits: '15:11',
        binary: toBin(config.rd, 5),
        decimal: config.rd,
        meaning: `目的 (${config.rdName})`,
      },
      {
        label: 'shamt',
        bits: '10:6',
        binary: toBin(config.shamt, 5),
        decimal: config.shamt,
        meaning: '位移量 (0)',
      },
      {
        label: 'funct',
        bits: '5:0',
        binary: toBin(config.funct, 6),
        decimal: config.funct,
        meaning: 'add = 100000',
      },
    ];
  }
  const signedImm = toSigned16(config.immediate);
  const opName =
    config.kind === 'lw'
      ? 'lw = 35 (100011)'
      : config.kind === 'sw'
      ? 'sw = 43 (101011)'
      : 'beq = 4 (000100)';
  const rtDesc =
    config.kind === 'lw'
      ? `目的 (${config.rtName})`
      : config.kind === 'sw'
      ? `待寫資料 (${config.rtName})`
      : `比較 2 (${config.rtName})`;
  const immDesc =
    config.kind === 'beq'
      ? `位移 ${signedImm} words (×4 = ${signedImm * 4} bytes)`
      : `偏移 ${signedImm} bytes`;

  return [
    {
      label: 'op',
      bits: '31:26',
      binary: toBin(config.opcode, 6),
      decimal: config.opcode,
      meaning: opName,
    },
    {
      label: 'rs',
      bits: '25:21',
      binary: toBin(config.rs, 5),
      decimal: config.rs,
      meaning:
        config.kind === 'beq'
          ? `比較 1 (${config.rsName})`
          : `基底位址 (${config.rsName})`,
    },
    {
      label: 'rt',
      bits: '20:16',
      binary: toBin(config.rt, 5),
      decimal: config.rt,
      meaning: rtDesc,
    },
    {
      label: 'immediate',
      bits: '15:0',
      binary: toBin(signedImm, 16),
      decimal: signedImm,
      meaning: immDesc,
    },
  ];
}

export function getFull32BitInstruction(config: InstructionConfig): number {
  if (config.format === 'R') {
    return (
      ((config.opcode & 0x3f) << 26) |
      ((config.rs & 0x1f) << 21) |
      ((config.rt & 0x1f) << 16) |
      ((config.rd & 0x1f) << 11) |
      ((config.shamt & 0x1f) << 6) |
      (config.funct & 0x3f)
    ) >>> 0;
  }
  return (
    ((config.opcode & 0x3f) << 26) |
    ((config.rs & 0x1f) << 21) |
    ((config.rt & 0x1f) << 16) |
    (toSigned16(config.immediate) & 0xffff)
  ) >>> 0;
}

export function simulateSingleCycle(
  config: InstructionConfig,
  customSignals?: ActualControlSignals
): SimulationResult {
  const standardSignals = getStandardControlSignals(config.kind);
  const signals = customSignals ?? standardToActualSignals(standardSignals);

  const inst32 = getFull32BitInstruction(config);
  const bits31_26 = (inst32 >>> 26) & 0x3f;
  const bits25_21 = (inst32 >>> 21) & 0x1f;
  const bits20_16 = (inst32 >>> 16) & 0x1f;
  const bits15_11 = (inst32 >>> 11) & 0x1f;
  const bits15_0_signed = toSigned16(inst32 & 0xffff);
  const bits5_0 = inst32 & 0x3f;

  // Stage 1: Fetch & PC + 4
  const pc = toSigned32(config.initialPc);
  const pcPlus4 = toSigned32(pc + 4);

  // Stage 2: Register File Reads & RegDst MUX ($zero is always hardwired to 0)
  const readReg1Num = bits25_21;
  const readReg2Num = bits20_16;
  const writeRegNum = signals.RegDst === 1 ? bits15_11 : bits20_16;

  const reg1Key = regNameFromNum(readReg1Num);
  const reg2Key = regNameFromNum(readReg2Num);
  const writeRegKey = regNameFromNum(writeRegNum);

  const readData1 = readReg1Num === 0 ? 0 : toSigned32(config.initialRegisters[reg1Key] ?? 0);
  const readData2 = readReg2Num === 0 ? 0 : toSigned32(config.initialRegisters[reg2Key] ?? 0);

  // Sign Extend & Shift Left 2 & Branch Adder
  const signExtendedImm = bits15_0_signed;
  const shiftedImm = toSigned32(signExtendedImm * 4);
  const branchTarget = toSigned32(pcPlus4 + shiftedImm);

  // Stage 3: ALUSrc MUX, ALU Control, ALU
  const aluInputA = readData1;
  const aluInputB = signals.ALUSrc === 1 ? signExtendedImm : readData2;
  const { code: aluControlCode, name: aluOperationName } = decodeALUControl(
    signals.ALUOp,
    bits5_0
  );
  const aluResult = executeALU(aluControlCode, aluInputA, aluInputB);
  const hasSignedOverflow =
    aluControlCode === '0010'
      ? checkAddSignedOverflow32(aluInputA, aluInputB)
      : aluControlCode === '0110'
      ? checkSubSignedOverflow32(aluInputA, aluInputB)
      : false;
  const zero: BitValue = aluResult === 0 ? 1 : 0;

  // Branch AND Gate -> PCSrc -> Next PC
  const pcSrc: BitValue = signals.Branch === 1 && zero === 1 ? 1 : 0;
  const nextPc = pcSrc === 1 ? branchTarget : pcPlus4;

  // Stage 4: Data Memory (check word alignment: address % 4 === 0 && address >= 0)
  const memoryAfter: Record<number, number> = { ...config.initialMemory };
  const memAddressAligned = aluResult % 4 === 0;
  const memAddressValid = memAddressAligned && aluResult >= 0;
  let memReadValue: number | null = null;
  let writtenMemory: SimulationResult['writtenMemory'] = null;
  const warnings: string[] = [];

  if (hasSignedOverflow) {
    warnings.push(
      `32 位元有號溢位：${aluInputA} 與 ${aluInputB} 執行 ${aluOperationName} 產生二補數溢位（回繞為 ${aluResult}）。本章單週期資料通道省略溢位例外處理（見課本 p.277）。`
    );
  }

  if (signals.MemRead === 1) {
    if (!memAddressValid) {
      warnings.push(
        `字組位址未對齊或非法位址（Address = ${aluResult}）：MIPS lw 要求位址為 4 的倍數且非負；真實處理器會觸發位址對齊例外，本教學模擬器回傳 0。`
      );
      memReadValue = 0;
    } else {
      memReadValue = toSigned32(config.initialMemory[aluResult] ?? 0);
    }
  }

  if (signals.MemWrite === 1) {
    if (!memAddressValid) {
      warnings.push(
        `字組位址未對齊或非法位址（Address = ${aluResult}）：MIPS sw 要求位址為 4 的倍數且非負；本教學模擬器拒絕寫入非法未對齊位址。`
      );
    } else {
      const oldVal = aluResult in config.initialMemory ? config.initialMemory[aluResult] : null;
      memoryAfter[aluResult] = readData2;
      writtenMemory = { address: aluResult, oldValue: oldVal, newValue: readData2 };
    }
  }

  // Stage 5: MemtoReg MUX & Register Writeback ($zero cannot be modified!)
  const writeBackData = signals.MemtoReg === 1 ? (memReadValue ?? 0) : aluResult;
  const registersAfter: Record<string, number> = { ...config.initialRegisters };
  if ('$zero' in registersAfter) {
    registersAfter['$zero'] = 0;
  }
  let writtenRegister: SimulationResult['writtenRegister'] = null;
  let zeroRegWriteBlocked = false;

  if (signals.RegWrite === 1) {
    if (writeRegNum === 0) {
      zeroRegWriteBlocked = true;
      registersAfter['$zero'] = 0;
      warnings.push(
        `$zero（0 號暫存器）在 MIPS 硬體中固定為 0，無法被修改（即使 RegWrite = 1，寫入 ${writeBackData} 仍會被硬體忽略）。`
      );
      writtenRegister = {
        name: '$zero',
        num: 0,
        oldValue: 0,
        newValue: 0,
      };
    } else {
      const oldValue = toSigned32(config.initialRegisters[writeRegKey] ?? 0);
      registersAfter[writeRegKey] = writeBackData;
      writtenRegister = {
        name: writeRegKey,
        num: writeRegNum,
        oldValue,
        newValue: writeBackData,
      };
    }
  }

  // Compare against reference standard execution to detect anomalies & explain causality
  const ref = customSignals ? simulateSingleCycle(config) : null;
  const anomalies: SimulationAnomaly[] = [];

  if (customSignals && ref) {
    if (standardSignals.RegDst !== 'X' && signals.RegDst !== standardSignals.RegDst) {
      anomalies.push({
        signal: 'RegDst',
        expected: standardSignals.RegDst,
        actual: signals.RegDst,
        severity: 'error',
        title: `RegDst 設為 ${signals.RegDst}（標準應為 ${standardSignals.RegDst}）`,
        detail:
          config.kind === 'add'
            ? `RegDst = 0 使 Write register 改選 rt (${regNameFromNum(bits20_16)}) 而非 rd (${regNameFromNum(bits15_11)})，運算結果寫入錯誤暫存器！`
            : `RegDst = 1 使 Write register 改選 Instruction[15–11]（編號 ${bits15_11} = ${regNameFromNum(bits15_11)}）而非 rt (${config.rtName})，目的暫存器錯誤！`,
        affectedWires: ['ctrl-regdst', 'muxregdst-to-reg'],
        affectedComponents: ['mux-regdst', 'registers'],
      });
    }

    if (signals.ALUSrc !== standardSignals.ALUSrc) {
      anomalies.push({
        signal: 'ALUSrc',
        expected: standardSignals.ALUSrc,
        actual: signals.ALUSrc,
        severity: 'error',
        title: `ALUSrc 設為 ${signals.ALUSrc}（標準應為 ${standardSignals.ALUSrc}）`,
        detail:
          signals.ALUSrc === 1
            ? `ALU 第二輸入誤選了符號延伸的 Instruction[15–0]（值為 ${signExtendedImm}），而非 Read data 2（${readData2}），導致 ALU 算出 ${aluResult}（應為 ${ref.aluResult}）。`
            : `ALU 第二輸入誤選了 Read data 2（${readData2}），而非符號延伸偏移量（${signExtendedImm}），導致算出的記憶體位址變成 ${aluResult}（應為 ${ref.aluResult}）。`,
        affectedWires: ['ctrl-alusrc', 'muxalu-to-alu'],
        affectedComponents: ['mux-alusrc', 'alu'],
      });
    }

    if (standardSignals.MemtoReg !== 'X' && signals.MemtoReg !== standardSignals.MemtoReg) {
      anomalies.push({
        signal: 'MemtoReg',
        expected: standardSignals.MemtoReg,
        actual: signals.MemtoReg,
        severity: 'error',
        title: `MemtoReg 設為 ${signals.MemtoReg}（標準應為 ${standardSignals.MemtoReg}）`,
        detail:
          config.kind === 'add'
            ? `MemtoReg = 1 使寫回暫存器的資料改取 Data Memory 輸出（${memReadValue ?? 0}），而非 ALU 結果（${aluResult}）。`
            : `MemtoReg = 0 使寫回 ${writeRegKey} 的數值變成 ALU 計算出的位址（${aluResult}），而非從 Memory[${aluResult}] 讀出的資料（${memReadValue ?? 0}）！`,
        affectedWires: ['ctrl-memtoreg', 'muxmem-to-reg'],
        affectedComponents: ['mux-memtoreg', 'registers'],
      });
    }

    if (signals.RegWrite !== standardSignals.RegWrite) {
      anomalies.push({
        signal: 'RegWrite',
        expected: standardSignals.RegWrite,
        actual: signals.RegWrite,
        severity: 'error',
        title: `RegWrite 設為 ${signals.RegWrite}（標準應為 ${standardSignals.RegWrite}）`,
        detail:
          signals.RegWrite === 0
            ? `RegWrite = 0 禁止寫入暫存器檔案，${config.kind === 'add' ? config.rdName : config.rtName} 不會更新，指令結果遺失。`
            : `RegWrite = 1 意外啟用了暫存器寫入！不該改寫暫存器的 ${config.kind} 指令把 ${writeBackData} 錯寫進 ${writeRegKey}。`,
        affectedWires: ['ctrl-regwrite', 'muxmem-to-reg'],
        affectedComponents: ['registers'],
      });
    }

    if (signals.MemRead !== standardSignals.MemRead) {
      anomalies.push({
        signal: 'MemRead',
        expected: standardSignals.MemRead,
        actual: signals.MemRead,
        severity: 'error',
        title: `MemRead 設為 ${signals.MemRead}（標準應為 ${standardSignals.MemRead}）`,
        detail:
          signals.MemRead === 0
            ? `MemRead = 0 未啟用資料記憶體讀取，lw 無法讀出 Memory[${aluResult}] 的內容。`
            : `MemRead = 1 誤啟用資料記憶體讀取，拿 ALU 結果 ${aluResult} 當位址存取記憶體${signals.MemWrite === 1 ? '（且與 MemWrite 同時啟用衝突）' : ''}。`,
        affectedWires: ['ctrl-memread', 'dmem-to-muxmem'],
        affectedComponents: ['data-mem'],
      });
    }

    if (signals.MemWrite !== standardSignals.MemWrite) {
      anomalies.push({
        signal: 'MemWrite',
        expected: standardSignals.MemWrite,
        actual: signals.MemWrite,
        severity: 'error',
        title: `MemWrite 設為 ${signals.MemWrite}（標準應為 ${standardSignals.MemWrite}）`,
        detail:
          signals.MemWrite === 0
            ? `MemWrite = 0 未啟用寫入，Data Memory[${aluResult}] 不會被更新，sw 指令無效。`
            : `MemWrite = 1 意外寫入資料記憶體！Read data 2 (${readData2}) 試圖覆寫 Memory[${aluResult}]，造成記憶體汙染！`,
        affectedWires: ['ctrl-memwrite', 'rd2-to-dmem', 'alu-to-dmem'],
        affectedComponents: ['data-mem'],
      });
    }

    if (signals.Branch !== standardSignals.Branch) {
      anomalies.push({
        signal: 'Branch',
        expected: standardSignals.Branch,
        actual: signals.Branch,
        severity: 'error',
        title: `Branch 設為 ${signals.Branch}（標準應為 ${standardSignals.Branch}）`,
        detail:
          signals.Branch === 0
            ? `Branch = 0 使 AND Gate 輸出 PCSrc 強制為 0，即使兩暫存器相等（Zero = ${zero}），beq 也無法跳躍至 ${branchTarget}。`
            : `Branch = 1 使非分支指令開放分支邏輯：目前 Zero = ${zero}，${zero === 1 ? `導致 PCSrc = 1 並錯誤跳躍到 ${branchTarget}！` : '目前因恰好 Zero = 0 尚未跳錯，但一旦 ALU 結果為 0 就會跳錯！'}`,
        affectedWires: ['ctrl-branch', 'and-pcsrc'],
        affectedComponents: ['and-gate', 'mux-pcsrc'],
      });
    }

    if (signals.ALUOp !== standardSignals.ALUOp) {
      anomalies.push({
        signal: 'ALUOp',
        expected: standardSignals.ALUOp,
        actual: signals.ALUOp,
        severity: 'error',
        title: `ALUOp 設為 ${signals.ALUOp}（標準應為 ${standardSignals.ALUOp}）`,
        detail:
          config.kind === 'add' && signals.ALUOp === '00'
            ? `ALUOp = 00 雖對 add 巧合輸出 0010 (ADD)，但跳過了 funct 解碼，違反 R 型指令設計規範。`
            : `ALUOp = ${signals.ALUOp} 使 ALU Control 輸出 ${aluControlCode} (${aluOperationName})，算出 ${aluResult}（標準為 ${ref.aluControlCode}，結果 ${ref.aluResult}）。`,
        affectedWires: ['ctrl-aluop', 'aluctrl-to-alu'],
        affectedComponents: ['alu-control', 'alu'],
      });
    }
  }

  const matchesRegisters = ref
    ? Object.keys({ ...ref.registersAfter, ...registersAfter }).every(
        (k) => (ref.registersAfter[k] ?? 0) === (registersAfter[k] ?? 0)
      )
    : true;
  const matchesMemory = ref
    ? Object.keys({ ...ref.memoryAfter, ...memoryAfter }).every(
        (k) => ref.memoryAfter[Number(k)] === memoryAfter[Number(k)]
      )
    : true;
  const matchesPc = ref ? ref.nextPc === nextPc : true;

  const hasErrorAnomalies = anomalies.some((a) => a.severity === 'error');
  const isCorrectResult = !hasErrorAnomalies && matchesRegisters && matchesMemory && matchesPc;

  let summaryVerdict = '所有控制訊號符合標準設定，資料通道執行結果完全正確。';
  if (hasErrorAnomalies) {
    if (matchesRegisters && matchesMemory && matchesPc) {
      summaryVerdict =
        '警告：控制訊號與標準設定不符！雖然在此數值下結果巧合相同，但硬體行為已異常，換一組資料即會出錯。';
    } else {
      summaryVerdict = '錯誤：控制訊號設定異常，已導致暫存器、記憶體或下一個 PC 產生錯誤結果！';
    }
  } else if (warnings.length > 0) {
    summaryVerdict = warnings[0];
  }

  const wireTones = computeFullCycleWireTones(config.kind, signals, pcSrc, anomalies);
  const errorComponents = Array.from(
    new Set(anomalies.flatMap((a) => a.affectedComponents))
  );
  const activeComponents = computeActiveComponents(config.kind, signals, pcSrc);

  const wireLabels: Record<string, string> = {
    'pc-to-imem': `PC=${pc}`,
    'add4-to-muxpc': `PC+4=${pcPlus4}`,
    'addbr-to-muxpc': `Target=${branchTarget}`,
    'muxpc-to-pc': `NextPC=${nextPc}`,
    'inst-31-26': `op=${toBin(bits31_26, 6)}`,
    'inst-25-21': `rs=${reg1Key}`,
    'inst-20-16-reg': `rt=${reg2Key}`,
    'inst-15-11-mux': `rd=${regNameFromNum(bits15_11)}`,
    'muxregdst-to-reg': `WR=${writeRegKey}`,
    'inst-15-0': `imm=${signExtendedImm}`,
    'inst-5-0': `funct=${toBin(bits5_0, 6)}`,
    'rd1-to-alu': `RD1=${readData1}`,
    'rd2-to-muxalu': `RD2=${readData2}`,
    'rd2-to-dmem': `WData=${readData2}`,
    'sext-to-muxalu': `Ext=${signExtendedImm}`,
    'sl2-to-addbr': `×4=${shiftedImm}`,
    'muxalu-to-alu': `B=${aluInputB}`,
    'alu-to-dmem': `Addr=${aluResult}`,
    'alu-to-muxmem': `ALU=${aluResult}`,
    'dmem-to-muxmem': memReadValue !== null ? `Mem=${memReadValue}` : 'Mem=—',
    'muxmem-to-reg': `WB=${writeBackData}`,
    'ctrl-regdst': `RegDst=${customSignals ? signals.RegDst : standardSignals.RegDst}`,
    'ctrl-branch': `Branch=${signals.Branch}`,
    'ctrl-memread': `MemRead=${signals.MemRead}`,
    'ctrl-memtoreg': `MemtoReg=${customSignals ? signals.MemtoReg : standardSignals.MemtoReg}`,
    'ctrl-aluop': `ALUOp=${signals.ALUOp}`,
    'ctrl-memwrite': `MemWrite=${signals.MemWrite}`,
    'ctrl-alusrc': `ALUSrc=${signals.ALUSrc}`,
    'ctrl-regwrite': `RegWrite=${signals.RegWrite}`,
    'aluctrl-to-alu': `${aluControlCode}`,
    'alu-zero': `Zero=${zero}`,
    'and-pcsrc': `PCSrc=${pcSrc}`,
  };

  return {
    config,
    signals,
    standardSignals,
    opcodeBin: toBin(bits31_26, 6),
    functBin: toBin(bits5_0, 6),
    pc,
    pcPlus4,
    readReg1Num,
    readReg2Num,
    writeRegNum,
    readData1,
    readData2,
    signExtendedImm,
    shiftedImm,
    branchTarget,
    aluInputA,
    aluInputB,
    aluControlCode,
    aluOperationName,
    aluResult,
    hasSignedOverflow,
    zero,
    pcSrc,
    nextPc,
    memReadValue,
    memAddressAligned,
    memAddressValid,
    zeroRegWriteBlocked,
    writeBackData,
    registersAfter,
    memoryAfter,
    writtenRegister,
    writtenMemory,
    isCorrectResult,
    anomalies,
    warnings,
    summaryVerdict,
    wireTones,
    wireLabels,
    activeComponents,
    errorComponents,
  };
}

function computeFullCycleWireTones(
  kind: InstructionKind,
  signals: ActualControlSignals,
  pcSrc: BitValue,
  anomalies: SimulationAnomaly[]
): Record<string, WireTone> {
  const tones: Record<string, WireTone> = {
    'pc-to-imem': 'pc',
    'pc-to-add4': 'pc',
    'const4-to-add4': 'pc',
    'add4-to-muxpc': pcSrc === 0 ? 'pc' : 'inactive',
    'add4-to-addbr': signals.Branch === 1 ? 'pc' : 'inactive',
    'addbr-to-muxpc': signals.Branch === 1 ? 'pc' : 'inactive',
    'muxpc-to-pc': 'pc',

    'imem-bus': 'data',
    'inst-31-26': 'control',
    'inst-25-21': 'data',
    'inst-20-16-reg': kind === 'lw' ? 'inactive' : 'data',
    'inst-20-16-mux': signals.RegWrite === 1 && signals.RegDst === 0 ? 'data' : 'inactive',
    'inst-15-11-mux': signals.RegWrite === 1 && signals.RegDst === 1 ? 'data' : 'inactive',
    'muxregdst-to-reg': signals.RegWrite === 1 ? 'data' : 'inactive',
    'inst-15-0': signals.ALUSrc === 1 || signals.Branch === 1 ? 'data' : 'inactive',
    'inst-5-0': signals.ALUOp === '10' ? 'control' : 'inactive',

    'rd1-to-alu': 'data',
    'rd2-to-muxalu': signals.ALUSrc === 0 ? 'data' : 'inactive',
    'rd2-to-dmem': signals.MemWrite === 1 ? 'data' : 'inactive',
    'sext-to-muxalu': signals.ALUSrc === 1 ? 'data' : 'inactive',
    'sext-to-sl2': signals.Branch === 1 ? 'pc' : 'inactive',
    'sl2-to-addbr': signals.Branch === 1 ? 'pc' : 'inactive',
    'muxalu-to-alu': 'data',
    'alu-to-dmem': signals.MemRead === 1 || signals.MemWrite === 1 ? 'data' : 'inactive',
    'alu-to-muxmem': signals.RegWrite === 1 && signals.MemtoReg === 0 ? 'writeback' : 'inactive',
    'dmem-to-muxmem':
      signals.MemRead === 1 && signals.RegWrite === 1 && signals.MemtoReg === 1
        ? 'writeback'
        : signals.MemRead === 1
        ? 'data'
        : 'inactive',
    'muxmem-to-reg': signals.RegWrite === 1 ? 'writeback' : 'inactive',

    'ctrl-regdst': signals.RegWrite === 1 && signals.RegDst === 1 ? 'control' : 'inactive',
    'ctrl-branch': signals.Branch === 1 ? 'control' : 'inactive',
    'ctrl-memread': signals.MemRead === 1 ? 'control' : 'inactive',
    'ctrl-memtoreg': signals.RegWrite === 1 && signals.MemtoReg === 1 ? 'control' : 'inactive',
    'ctrl-aluop': 'control',
    'ctrl-memwrite': signals.MemWrite === 1 ? 'control' : 'inactive',
    'ctrl-alusrc': signals.ALUSrc === 1 ? 'control' : 'inactive',
    'ctrl-regwrite': signals.RegWrite === 1 ? 'control' : 'inactive',
    'aluctrl-to-alu': 'control',
    'alu-zero': signals.Branch === 1 ? 'control' : 'inactive',
    'and-pcsrc': pcSrc === 1 ? 'pc' : signals.Branch === 1 ? 'control' : 'inactive',
  };

  if (kind === 'sw' && signals.MemWrite === 1) {
    tones['rd2-to-dmem'] = 'writeback';
  }

  for (const anomaly of anomalies) {
    if (anomaly.severity === 'error') {
      for (const wireId of anomaly.affectedWires) {
        tones[wireId] = 'error';
      }
    }
  }

  return tones;
}

function computeActiveComponents(
  _kind: InstructionKind,
  signals: ActualControlSignals,
  pcSrc: BitValue
): ComponentId[] {
  const active = new Set<ComponentId>([
    'pc',
    'inst-mem',
    'add-pc4',
    'control',
    'registers',
    'mux-alusrc',
    'alu-control',
    'alu',
    'mux-pcsrc',
  ]);
  if (signals.RegWrite === 1) {
    active.add('mux-regdst');
    active.add('mux-memtoreg');
  }
  if (signals.ALUSrc === 1 || signals.Branch === 1) {
    active.add('sign-extend');
  }
  if (signals.MemRead === 1 || signals.MemWrite === 1) {
    active.add('data-mem');
  }
  if (signals.Branch === 1 || pcSrc === 1) {
    active.add('shift-left-2');
    active.add('add-branch');
    active.add('and-gate');
    active.add('zero');
  }
  return Array.from(active);
}
