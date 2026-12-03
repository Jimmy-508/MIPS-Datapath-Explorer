import { ExamQuestion } from '../types/mips';
import { DEFAULT_INSTRUCTIONS } from './instructionsData';

const PATH_OPTIONS = [
  { id: 'reg-read2', label: 'Registers Read data 2 參與本指令有效運作' },
  { id: 'sign-extend', label: 'Sign-extend（符號延伸）參與本指令有效運作' },
  { id: 'shift-left-2', label: 'Shift left 2 與分支目標加法器參與 PC 決策' },
  { id: 'data-mem', label: 'Data Memory（資料記憶體）被讀取或寫入' },
  { id: 'reg-writeback', label: '經由 MemtoReg MUX 寫回 Registers（暫存器更新）' },
];

export const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'q-add-core',
    title: '題目 1：R 型加法指令 (add)',
    difficulty: '基礎',
    instruction: {
      ...DEFAULT_INSTRUCTIONS.add,
      initialPc: 1000,
      initialRegisters: { $s0: 20, $s1: 10, $s2: 0, $t0: 0 },
    },
    promptNote: '已知 PC = 1000、$s1 = 10、$s0 = 20、$s2 = 0。請填寫控制訊號、有效路徑與執行後結果。',
    expectedPathOptions: PATH_OPTIONS,
    correctPathIds: ['reg-read2', 'reg-writeback'],
  },
  {
    id: 'q-lw-core',
    title: '題目 2：載入字組指令 (lw)',
    difficulty: '核心',
    instruction: {
      ...DEFAULT_INSTRUCTIONS.lw,
      initialPc: 1000,
      initialRegisters: { $s1: 1000, $t0: 5, $s0: 20, $s2: 0 },
      initialMemory: { 1000: 15, 1004: 42, 1008: 99, 1012: 128 },
    },
    promptNote: '已知 PC = 1000、$s1 = 1000、$t0 = 5、Memory[1008] = 99。注意區分 ALU 計算結果與最終寫回 $t0 的值！',
    expectedPathOptions: PATH_OPTIONS,
    correctPathIds: ['sign-extend', 'data-mem', 'reg-writeback'],
  },
  {
    id: 'q-sw-core',
    title: '題目 3：儲存字組指令 (sw) 與 Don\'t Care 判斷',
    difficulty: '核心',
    instruction: {
      ...DEFAULT_INSTRUCTIONS.sw,
      initialPc: 1000,
      initialRegisters: { $s1: 1000, $t0: 99, $s0: 20, $s2: 0 },
      initialMemory: { 1000: 15, 1004: 42, 1008: 0, 1012: 128 },
    },
    promptNote: '已知 PC = 1000、$s1 = 1000、$t0 = 99、Memory[1008] = 0。請正確標示 X（Don\'t Care）控制訊號！',
    expectedPathOptions: PATH_OPTIONS,
    correctPathIds: ['reg-read2', 'sign-extend', 'data-mem'],
  },
  {
    id: 'q-beq-taken',
    title: '題目 4：分支指令相等跳躍 (beq taken)',
    difficulty: '核心',
    instruction: {
      ...DEFAULT_INSTRUCTIONS.beq,
      initialPc: 1000,
      immediate: 3,
      assembly: 'beq $s1, $s2, 3',
      initialRegisters: { $s1: 20, $s2: 20, $s0: 10, $t0: 0 },
    },
    promptNote: '已知 PC = 1000、$s1 = 20、$s2 = 20，已編碼分支位移為 3。請推算 ALU 減法結果與下一個 PC。',
    expectedPathOptions: PATH_OPTIONS,
    correctPathIds: ['reg-read2', 'sign-extend', 'shift-left-2'],
  },
  {
    id: 'q-beq-not-taken',
    title: '題目 5：分支指令不相等未跳躍 (beq not taken)',
    difficulty: '進階',
    instruction: {
      ...DEFAULT_INSTRUCTIONS.beq,
      initialPc: 1000,
      immediate: 3,
      assembly: 'beq $s1, $s2, 3',
      initialRegisters: { $s1: 20, $s2: 15, $s0: 10, $t0: 0 },
    },
    promptNote: '已知 PC = 1000、$s1 = 20、$s2 = 15，已編碼分支位移為 3。注意：Branch 訊號值與是否跳躍是兩件事！',
    expectedPathOptions: PATH_OPTIONS,
    correctPathIds: ['reg-read2', 'sign-extend', 'shift-left-2'],
  },
  {
    id: 'q-beq-negative',
    title: '題目 6：分支指令負數位移往回跳（迴圈情境）',
    difficulty: '進階',
    instruction: {
      ...DEFAULT_INSTRUCTIONS.beq,
      initialPc: 1020,
      immediate: -2,
      assembly: 'beq $s1, $s2, -2',
      initialRegisters: { $s1: 40, $s2: 40, $s0: 10, $t0: 0 },
    },
    promptNote: '已知 PC = 1020、$s1 = 40、$s2 = 40，已編碼分支位移為 -2（二補數負數）。請以 PC + 4 為基準計算跳躍後的新 PC！',
    expectedPathOptions: PATH_OPTIONS,
    correctPathIds: ['reg-read2', 'sign-extend', 'shift-left-2'],
  },
];
