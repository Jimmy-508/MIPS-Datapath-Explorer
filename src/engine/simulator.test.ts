import { describe, expect, it } from 'vitest';
import { DEFAULT_INSTRUCTIONS } from '../data/instructionsData';
import {
  decodeALUControl,
  getStandardControlSignals,
  simulateSingleCycle,
  standardToActualSignals,
} from './simulator';

describe('MIPS Single-Cycle Simulator Acceptance Tests', () => {
  it('executes add $s2, $s1, $s0 correctly (10 + 20 = 30)', () => {
    const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS.add);
    expect(res.aluControlCode).toBe('0010');
    expect(res.aluResult).toBe(30);
    expect(res.registersAfter['$s2']).toBe(30);
    expect(res.nextPc).toBe(1004);
    expect(res.writtenMemory).toBeNull();
    expect(res.isCorrectResult).toBe(true);
    expect(res.standardSignals).toEqual({
      RegDst: 1,
      ALUSrc: 0,
      MemtoReg: 0,
      RegWrite: 1,
      MemRead: 0,
      MemWrite: 0,
      Branch: 0,
      ALUOp: '10',
    });
  });

  it('executes lw $t0, 8($s1) correctly (addr 1008 -> $t0 = 99)', () => {
    const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS.lw);
    expect(res.aluControlCode).toBe('0010');
    expect(res.aluResult).toBe(1008);
    expect(res.memReadValue).toBe(99);
    expect(res.registersAfter['$t0']).toBe(99);
    expect(res.nextPc).toBe(1004);
    expect(res.writtenMemory).toBeNull();
    expect(res.isCorrectResult).toBe(true);
  });

  it('executes sw $t0, 8($s1) correctly (addr 1008 <- 99, no register modified)', () => {
    const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS.sw);
    expect(res.aluControlCode).toBe('0010');
    expect(res.aluResult).toBe(1008);
    expect(res.memoryAfter[1008]).toBe(99);
    expect(res.writtenRegister).toBeNull();
    expect(res.registersAfter).toEqual(DEFAULT_INSTRUCTIONS.sw.initialRegisters);
    expect(res.nextPc).toBe(1004);
    expect(res.isCorrectResult).toBe(true);
    expect(res.standardSignals.RegDst).toBe('X');
    expect(res.standardSignals.MemtoReg).toBe('X');
  });

  it('executes beq equal case correctly (PC = 1000, offset = 3 -> Next PC = 1016)', () => {
    const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS.beq);
    expect(res.aluControlCode).toBe('0110');
    expect(res.aluResult).toBe(0);
    expect(res.zero).toBe(1);
    expect(res.pcSrc).toBe(1);
    expect(res.branchTarget).toBe(1016);
    expect(res.nextPc).toBe(1016);
    expect(res.writtenRegister).toBeNull();
    expect(res.writtenMemory).toBeNull();
    expect(res.isCorrectResult).toBe(true);
  });

  it('executes beq not-equal case correctly (PC = 1000 -> Next PC = 1004)', () => {
    const notEq = {
      ...DEFAULT_INSTRUCTIONS.beq,
      initialRegisters: { ...DEFAULT_INSTRUCTIONS.beq.initialRegisters, $s2: 15 },
    };
    const res = simulateSingleCycle(notEq);
    expect(res.aluResult).toBe(5);
    expect(res.zero).toBe(0);
    expect(res.signals.Branch).toBe(1);
    expect(res.pcSrc).toBe(0);
    expect(res.nextPc).toBe(1004);
    expect(res.isCorrectResult).toBe(true);
  });

  it('supports negative branch offset correctly (PC = 1000, offset = -2 -> 1004 - 8 = 996)', () => {
    const negBeq = {
      ...DEFAULT_INSTRUCTIONS.beq,
      immediate: -2,
    };
    const res = simulateSingleCycle(negBeq);
    expect(res.signExtendedImm).toBe(-2);
    expect(res.shiftedImm).toBe(-8);
    expect(res.branchTarget).toBe(996);
    expect(res.nextPc).toBe(996);
    expect(res.isCorrectResult).toBe(true);
  });

  it('respects ALUSrc toggle in free-lab mode without silently fixing errors', () => {
    const std = standardToActualSignals(getStandardControlSignals('lw'));
    const faulty = { ...std, ALUSrc: 0 as const };
    const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS.lw, faulty);
    // ALUSrc=0 selects Read data 2 ($t0=20) instead of immediate (8) -> ALU=1020 instead of 1008
    expect(res.aluInputB).toBe(20);
    expect(res.aluResult).toBe(1020);
    expect(res.registersAfter['$t0']).not.toBe(99);
    expect(res.isCorrectResult).toBe(false);
    expect(res.anomalies.some((a) => a.signal === 'ALUSrc')).toBe(true);
  });

  it('respects RegDst toggle (add with RegDst=0 writes rt=$s0 instead of rd=$s2)', () => {
    const std = standardToActualSignals(getStandardControlSignals('add'));
    const faulty = { ...std, RegDst: 0 as const };
    const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS.add, faulty);
    expect(res.writeRegNum).toBe(16); // $s0
    expect(res.registersAfter['$s0']).toBe(30);
    expect(res.registersAfter['$s2']).toBe(0);
    expect(res.isCorrectResult).toBe(false);
  });

  it('respects MemtoReg toggle (lw with MemtoReg=0 writes address 1008 into $t0)', () => {
    const std = standardToActualSignals(getStandardControlSignals('lw'));
    const faulty = { ...std, MemtoReg: 0 as const };
    const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS.lw, faulty);
    expect(res.registersAfter['$t0']).toBe(1008);
    expect(res.isCorrectResult).toBe(false);
  });

  it('does not modify registers when RegWrite = 0', () => {
    const std = standardToActualSignals(getStandardControlSignals('add'));
    const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS.add, { ...std, RegWrite: 0 });
    expect(res.writtenRegister).toBeNull();
    expect(res.registersAfter['$s2']).toBe(0);
    expect(res.isCorrectResult).toBe(false);
  });

  it('does not modify memory when MemWrite = 0', () => {
    const std = standardToActualSignals(getStandardControlSignals('sw'));
    const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS.sw, { ...std, MemWrite: 0 });
    expect(res.writtenMemory).toBeNull();
    expect(res.memoryAfter[1008]).toBe(0);
    expect(res.isCorrectResult).toBe(false);
  });

  it('treats Don\'t Care (RegDst/MemtoReg) as valid for sw and beq when RegWrite=0', () => {
    for (const kind of ['sw', 'beq'] as const) {
      for (const rd of [0, 1] as const) {
        for (const mtr of [0, 1] as const) {
          const sig = standardToActualSignals(getStandardControlSignals(kind), {
            RegDst: rd,
            MemtoReg: mtr,
          });
          const res = simulateSingleCycle(DEFAULT_INSTRUCTIONS[kind], sig);
          expect(res.isCorrectResult).toBe(true);
          expect(res.anomalies).toHaveLength(0);
        }
      }
    }
  });

  it('keeps ALUOp (2-bit) distinct from ALU Control (4-bit)', () => {
    expect(decodeALUControl('00', 0b111111).code).toBe('0010');
    expect(decodeALUControl('01', 0b111111).code).toBe('0110');
    expect(decodeALUControl('10', 0b100000).code).toBe('0010'); // add
    expect(decodeALUControl('10', 0b100010).code).toBe('0110'); // sub
    expect(decodeALUControl('10', 0b100100).code).toBe('0000'); // AND
    expect(decodeALUControl('10', 0b100101).code).toBe('0001'); // OR
    expect(decodeALUControl('10', 0b101010).code).toBe('0111'); // slt
  });

  it('prevents $zero register from ever being modified', () => {
    const writeZero = {
      ...DEFAULT_INSTRUCTIONS.add,
      rd: 0,
      rdName: '$zero',
      assembly: 'add $zero, $s1, $s0',
      initialRegisters: { ...DEFAULT_INSTRUCTIONS.add.initialRegisters, $zero: 0 },
    };
    const res = simulateSingleCycle(writeZero);
    expect(res.aluResult).toBe(30);
    expect(res.zeroRegWriteBlocked).toBe(true);
    expect(res.registersAfter['$zero']).toBe(0);
    expect(res.warnings.length).toBeGreaterThan(0);
  });

  it('detects 32-bit signed overflow on add and reports Chapter 4 limitation', () => {
    const overflowAdd = {
      ...DEFAULT_INSTRUCTIONS.add,
      initialRegisters: {
        ...DEFAULT_INSTRUCTIONS.add.initialRegisters,
        $s1: 2147483647, // INT32_MAX
        $s0: 1,
      },
    };
    const res = simulateSingleCycle(overflowAdd);
    expect(res.hasSignedOverflow).toBe(true);
    expect(res.aluResult).toBe(-2147483648);
    expect(res.warnings.some((w) => w.includes('溢位'))).toBe(true);
  });

  it('checks word alignment for lw and sw and blocks unaligned writes', () => {
    const unalignedLw = { ...DEFAULT_INSTRUCTIONS.lw, immediate: 2 };
    const resLw = simulateSingleCycle(unalignedLw);
    expect(resLw.aluResult).toBe(1002);
    expect(resLw.memAddressAligned).toBe(false);
    expect(resLw.memAddressValid).toBe(false);
    expect(resLw.warnings.some((w) => w.includes('未對齊'))).toBe(true);

    const unalignedSw = { ...DEFAULT_INSTRUCTIONS.sw, immediate: 3 };
    const resSw = simulateSingleCycle(unalignedSw);
    expect(resSw.aluResult).toBe(1003);
    expect(resSw.memAddressAligned).toBe(false);
    expect(resSw.writtenMemory).toBeNull();
    expect(resSw.memoryAfter[1003]).toBeUndefined();
  });
});
