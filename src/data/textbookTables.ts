// Exact tables transcribed and verified from《計算機組織與設計》Chapter 4 (p.283–294)

export const ALU_4BIT_CODE_TABLE = {
  ref: '課本第 4 章 p.283（附錄 B 4 位元 ALU 控制線定義）',
  rows: [
    { code: '0000', fn: 'AND', zh: '位元及（Bitwise AND）' },
    { code: '0001', fn: 'OR', zh: '位元或（Bitwise OR）' },
    { code: '0010', fn: 'add', zh: '加法（Add）' },
    { code: '0110', fn: 'subtract', zh: '減法（Subtract）' },
    { code: '0111', fn: 'set on less than', zh: '小於則設為 1（SLT）' },
    { code: '1100', fn: 'NOR', zh: '位元反或（Bitwise NOR，基本子集未用）' },
  ],
};

export const FIG_4_12_TABLE = {
  figure: '圖 4.12',
  page: 'p.284',
  title: 'ALU 控制訊號應如何設定端視 ALUOp 控制位元及 R-型指令的不同功能碼而定',
  rows: [
    { opcode: 'LW', aluOp: '00', op: '載入字組', funct: 'XXXXXX', action: '加', aluCtrl: '0010' },
    { opcode: 'SW', aluOp: '00', op: '儲存字組', funct: 'XXXXXX', action: '加', aluCtrl: '0010' },
    { opcode: 'Branch equal', aluOp: '01', op: '若等於則分支', funct: 'XXXXXX', action: '減', aluCtrl: '0110' },
    { opcode: 'R-型', aluOp: '10', op: '加 (add)', funct: '100000', action: '加', aluCtrl: '0010' },
    { opcode: 'R-型', aluOp: '10', op: '減 (sub)', funct: '100010', action: '減', aluCtrl: '0110' },
    { opcode: 'R-型', aluOp: '10', op: '及 (AND)', funct: '100100', action: '及', aluCtrl: '0000' },
    { opcode: 'R-型', aluOp: '10', op: '或 (OR)', funct: '100101', action: '或', aluCtrl: '0001' },
    { opcode: 'R-型', aluOp: '10', op: '若小於則設定 (slt)', funct: '101010', action: '若小於則設定', aluCtrl: '0111' },
  ],
};

export const FIG_4_13_TABLE = {
  figure: '圖 4.13',
  page: 'p.285',
  title: '4 位元 ALU 控制訊號［稱為運作 (operation)］的真值表',
  rows: [
    { op1: '0', op0: '0', f5: 'X', f4: 'X', f3: 'X', f2: 'X', f1: 'X', f0: 'X', out: '0010' },
    { op1: 'X', op0: '1', f5: 'X', f4: 'X', f3: 'X', f2: 'X', f1: 'X', f0: 'X', out: '0110' },
    { op1: '1', op0: 'X', f5: 'X', f4: 'X', f3: '0', f2: '0', f1: '0', f0: '0', out: '0010' },
    { op1: '1', op0: 'X', f5: 'X', f4: 'X', f3: '0', f2: '0', f1: '1', f0: '0', out: '0110' },
    { op1: '1', op0: 'X', f5: 'X', f4: 'X', f3: '0', f2: '1', f1: '0', f0: '0', out: '0000' },
    { op1: '1', op0: 'X', f5: 'X', f4: 'X', f3: '0', f2: '1', f1: '0', f0: '1', out: '0001' },
    { op1: '1', op0: 'X', f5: 'X', f4: 'X', f3: '1', f2: '0', f1: '1', f0: '0', out: '0111' },
  ],
};

export const FIG_4_14_AND_4_23_FORMATS = {
  figure: '圖 4.14 & 圖 4.23',
  page: 'p.286, p.294',
  title: 'MIPS 指令格式（R 型、載入/儲存 I 型、分支 I 型、跳躍 J 型）',
  formats: [
    {
      label: 'a. R-型指令（add, sub, AND, OR, slt）',
      ref: '圖 4.14a（p.286）',
      fields: [
        { name: 'op = 0', bits: '31:26', width: 6 },
        { name: 'rs', bits: '25:21', width: 5 },
        { name: 'rt', bits: '20:16', width: 5 },
        { name: 'rd', bits: '15:11', width: 5 },
        { name: 'shamt', bits: '10:6', width: 5 },
        { name: 'funct', bits: '5:0', width: 6 },
      ],
    },
    {
      label: 'b. 載入或儲存指令（lw: op=35, sw: op=43）',
      ref: '圖 4.14b（p.286）',
      fields: [
        { name: '35 or 43', bits: '31:26', width: 6 },
        { name: 'rs', bits: '25:21', width: 5 },
        { name: 'rt', bits: '20:16', width: 5 },
        { name: 'address (16-bit offset)', bits: '15:0', width: 16 },
      ],
    },
    {
      label: 'c. 分支指令（beq: op=4）',
      ref: '圖 4.14c（p.286）',
      fields: [
        { name: '4', bits: '31:26', width: 6 },
        { name: 'rs', bits: '25:21', width: 5 },
        { name: 'rt', bits: '20:16', width: 5 },
        { name: 'address (16-bit word offset)', bits: '15:0', width: 16 },
      ],
    },
    {
      label: 'd. 跳躍指令（j: op=2 = 000010）',
      ref: '圖 4.23（p.294）',
      fields: [
        { name: '000010', bits: '31:26', width: 6 },
        { name: 'address (26-bit jump target)', bits: '25:0', width: 26 },
      ],
    },
  ],
};

export const FIG_4_16_TABLE = {
  figure: '圖 4.16',
  page: 'p.288',
  title: '七條控制訊號每一條的效用',
  rows: [
    {
      signal: 'RegDst',
      deasserted: 'Write register 目的暫存器編號來自 rt 欄位（指令的 20:16 位元）。',
      asserted: 'Write register 目的暫存器編號來自 rd 欄位（指令的 15:11 位元）。',
    },
    {
      signal: 'RegWrite',
      deasserted: '無。',
      asserted: '將 Write data 輸入的值寫入 Write register 輸入所指定的暫存器中。',
    },
    {
      signal: 'ALUSrc',
      deasserted: 'ALU 的第二個運算元來自暫存器檔案第二個輸出埠（Read data 2）。',
      asserted: 'ALU 的第二個運算元來自指令中最低的 16 個位元經過符號延伸後的值。',
    },
    {
      signal: 'PCSrc',
      deasserted: '由計算 PC + 4 的加法器的輸出來替換原本的 PC 值。',
      asserted: '由計算分支目標位址的加法器的輸出來替換原本的 PC 值。',
    },
    {
      signal: 'MemRead',
      deasserted: '無。',
      asserted: '將數據記憶體中 Address 輸入所指定位址的內容送至 Read data 輸出。',
    },
    {
      signal: 'MemWrite',
      deasserted: '無。',
      asserted: '將數據記憶體中 Address 輸入所指定位址的內容置換為 Write data 輸入的值。',
    },
    {
      signal: 'MemtoReg',
      deasserted: '暫存器 Write data 輸入的值來自 ALU。',
      asserted: '暫存器 Write data 輸入的值來自數據記憶體。',
    },
  ],
};

export const FIG_4_18_TABLE = {
  figure: '圖 4.18',
  page: 'p.290',
  title: '控制訊號線的設定完全取決於指令中的運作碼欄位',
  rows: [
    {
      inst: 'R 格式 (add)',
      RegDst: '1',
      ALUSrc: '0',
      MemtoReg: '0',
      RegWrite: '1',
      MemRead: '0',
      MemWrite: '0',
      Branch: '0',
      ALUOp1: '1',
      ALUOp0: '0',
    },
    {
      inst: 'lw',
      RegDst: '0',
      ALUSrc: '1',
      MemtoReg: '1',
      RegWrite: '1',
      MemRead: '1',
      MemWrite: '0',
      Branch: '0',
      ALUOp1: '0',
      ALUOp0: '0',
    },
    {
      inst: 'sw',
      RegDst: 'X',
      ALUSrc: '1',
      MemtoReg: 'X',
      RegWrite: '0',
      MemRead: '0',
      MemWrite: '1',
      Branch: '0',
      ALUOp1: '0',
      ALUOp0: '0',
    },
    {
      inst: 'beq',
      RegDst: 'X',
      ALUSrc: '0',
      MemtoReg: 'X',
      RegWrite: '0',
      MemRead: '0',
      MemWrite: '0',
      Branch: '1',
      ALUOp1: '0',
      ALUOp0: '1',
    },
  ],
};

export const FIG_4_22_TABLE = {
  figure: '圖 4.22',
  page: 'p.293',
  title: '簡單單一週期製作的控制功能完整說明於此真值表中',
  inputs: [
    { name: 'Op5', r: '0', lw: '1', sw: '1', beq: '0' },
    { name: 'Op4', r: '0', lw: '0', sw: '0', beq: '0' },
    { name: 'Op3', r: '0', lw: '0', sw: '1', beq: '0' },
    { name: 'Op2', r: '0', lw: '0', sw: '0', beq: '1' },
    { name: 'Op1', r: '0', lw: '1', sw: '1', beq: '0' },
    { name: 'Op0', r: '0', lw: '1', sw: '1', beq: '0' },
  ],
  outputs: [
    { name: 'RegDst', r: '1', lw: '0', sw: 'X', beq: 'X' },
    { name: 'ALUSrc', r: '0', lw: '1', sw: '1', beq: '0' },
    { name: 'MemtoReg', r: '0', lw: '1', sw: 'X', beq: 'X' },
    { name: 'RegWrite', r: '1', lw: '1', sw: '0', beq: '0' },
    { name: 'MemRead', r: '0', lw: '1', sw: '0', beq: '0' },
    { name: 'MemWrite', r: '0', lw: '0', sw: '1', beq: '0' },
    { name: 'Branch', r: '0', lw: '0', sw: '0', beq: '1' },
    { name: 'ALUOp1', r: '1', lw: '0', sw: '0', beq: '0' },
    { name: 'ALUOp0', r: '0', lw: '0', sw: '0', beq: '1' },
  ],
};

export const TEXTBOOK_VERIFICATION_NOTES = [
  {
    ref: '圖 4.11（p.282）',
    detail:
      '課本原圖三個多工器上未印出 0、1 腳位編號（編號自圖 4.10 與圖 4.15 標註）；本系統重繪圖 4.11 時保留課本原拓樸與輸入上下順序，並與圖 4.15/4.17 保持一致。',
  },
  {
    ref: '圖 4.15（p.287）與圖 4.17（p.289）',
    detail:
      '右上分支加法器輸出在中文譯本印作「ALU 結果」，與主 ALU 輸出同名；系統保留原圖標示並在互動說明中釐清其為分支目標位址。',
  },
  {
    ref: '圖 4.20（p.291）',
    detail:
      '掃描原圖中分支加法器內出現印刷錯植「加 Add 器」，重繪時已修正為清楚的「Add / 加法器」。',
  },
  {
    ref: '圖 4.17（p.289）ALUOp 寬度',
    detail:
      '圖 4.17 繪圖線上未印「/2」匯流排寬度斜線，但課文 p.287 與 p.289 明確定義 ALUOp 為 2 位元（ALUOp1, ALUOp0），本系統於標註與資料表均明確標示 2-bit。',
  },
  {
    ref: '圖 4.24（p.295）Jump 訊號',
    detail:
      '課本圖 4.18 與圖 4.22 僅包含基本 9 條控制輸出；Jump 控制訊號依 p.294–295 範例於圖 4.24 獨立呈現（Jump MUX 上方為 1 = Jump address，下方為 0 = PCSrc MUX 輸出）。',
  },
  {
    ref: '補充圖 S1（sw 獨立執行路徑）',
    detail:
      '課本僅繪製圖 4.19（R-type）、圖 4.20（lw）與圖 4.21（beq），未單獨繪製 sw；本系統依圖 4.17 拓樸獨立補繪並明確標示為「補充圖 S1」，不冒用課本圖號。',
  },
];
