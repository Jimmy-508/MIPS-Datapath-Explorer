import { ComponentGroupKey, ComponentId, ComponentInfo } from '../types/mips';

export const COMPONENTS_DATA: ComponentInfo[] = [
  {
    id: 'pc',
    canvasIds: ['pc'],
    englishName: 'PC (Program Counter)',
    chineseName: '程式計數器',
    category: 'state',
    whyNeeded:
      'CPU 必須知道「目前要執行記憶體中哪一條指令」，且每個時脈週期結束後必須能穩定切換到下一條指令位址。PC 就是專門保存目前指令位址的 32 位元狀態暫存器。',
    inputs: '下一個指令的 32 位元位址（來自 PCSrc 多工器的輸出：PC + 4 或 Branch Target）。',
    dataSource: '圖 4.17 右上方 PCSrc MUX 的輸出（再往回溯源則來自 PC+4 加法器或分支目標加法器）。',
    operation:
      '在目前時脈週期中持續輸出當前指令位址；在下一個時脈邊緣（clock edge）到來時，無條件將輸入端的新位址鎖存（寫入）為下一週期的 PC 值。因此 PC 不需要額外的寫入控制訊號。',
    destination: '同時送往兩處：① Instruction Memory 的 Read address（讀取指令）；② 左上方 PC+4 加法器（預先計算下一道連續指令位址）。',
    usedBy: ['add', 'lw', 'sw', 'beq'],
    usedByNote: '所有 MIPS 指令在指令擷取（IF）與 PC 更新階段都必須使用 PC。',
    textbookRef: '圖 4.5b、圖 4.6（p.275）',
  },
  {
    id: 'inst-mem',
    canvasIds: ['inst-mem'],
    englishName: 'Instruction Memory',
    chineseName: '指令記憶體',
    category: 'state',
    whyNeeded:
      '程式編譯後的 32 位元機器碼存放在記憶體中。在單週期 CPU 中，為了讓同一週期內能同時「讀取指令」與「讀寫資料（lw/sw）」而不發生結構危障，因此將指令記憶體與資料記憶體分開設計。',
    inputs: '32 位元的 Read address（指令位址）。',
    dataSource: '直接來自 PC 的輸出。',
    operation:
      '根據輸入位址取出對應的 32 位元機器碼指令（Instruction[31–0]）。因為單週期資料通道執行時不會修改指令內容，故不需 MemRead 或 MemWrite 控制訊號，行為可視為組合讀取。',
    destination:
      '32 位元指令依位元欄位分流至多個目的地：[31–26] 送 Control、[25–21] 送 Read reg 1、[20–16] 送 Read reg 2 與 RegDst MUX(0)、[15–11] 送 RegDst MUX(1)、[15–0] 送 Sign Extend、[5–0] 送 ALU Control。',
    usedBy: ['add', 'lw', 'sw', 'beq'],
    usedByNote: '所有指令都必須從指令記憶體擷取 32 位元機器碼。',
    textbookRef: '圖 4.5a、圖 4.6（p.275）、自我檢查 II（p.282）',
  },
  {
    id: 'registers',
    canvasIds: ['registers'],
    englishName: 'Registers (Register File)',
    chineseName: '暫存器檔案',
    category: 'state',
    whyNeeded:
      'MIPS 屬於 Load-Store 架構，算術邏輯運算與基底位址計算都必須對 CPU 內部的高速暫存器進行讀寫。單週期指令（如 add）在同一週期需要同時讀出兩個暫存器並寫回一個暫存器，因此需要雙讀埠、單寫埠的 32 個暫存器集合。',
    inputs:
      '三組 5 位元暫存器編號（Read register 1、Read register 2、Write register）、一組 32 位元 Write data，以及 1 位元控制訊號 RegWrite。',
    dataSource:
      'Read reg 1 來自 Instruction[25–21] (rs)；Read reg 2 來自 Instruction[20–16] (rt)；Write reg 來自 RegDst MUX；Write data 來自 MemtoReg MUX；RegWrite 來自 Control。',
    operation:
      '讀取端為組合邏輯，隨時輸出對應編號暫存器的 32 位元內容（Read data 1 與 Read data 2）；寫入端受邊緣觸發時脈與 RegWrite 控制，僅當 RegWrite = 1 時才在時脈邊緣將 Write data 寫入 Write register。',
    destination:
      'Read data 1 送往 ALU 第一輸入端；Read data 2 同時送往 ALUSrc MUX(0) 與 Data Memory 的 Write data 埠。',
    usedBy: ['add', 'lw', 'sw', 'beq'],
    usedByNote: 'add 讀2寫1；lw 讀1寫1；sw 讀2不寫；beq 讀2不寫。四種指令皆使用。',
    textbookRef: '圖 4.7a（p.277）',
  },
  {
    id: 'alu',
    canvasIds: ['alu'],
    englishName: 'ALU (Arithmetic Logic Unit)',
    chineseName: '算術邏輯單元',
    category: 'combinational',
    whyNeeded:
      'CPU 的核心運算引擎。不同指令需要對運算元進行不同計算：add 做加法、lw/sw 計算記憶體位址（基底 + 偏移）、beq 透過減法比較兩暫存器是否相等。透過單一可控制的 ALU 即可共用硬體完成上述工作。',
    inputs: '兩組 32 位元資料輸入（來自 Read data 1 與 ALUSrc MUX），以及來自 ALU Control 的 4 位元 ALU operation 控制碼。',
    dataSource: '第一輸入來自 Registers Read data 1；第二輸入來自 ALUSrc MUX 輸出；4 位元控制碼來自 ALU Control。',
    operation:
      '純組合邏輯。依 4 位元控制碼（如 0010 加法、0110 減法）對兩輸入執行運算，產生 32 位元 ALU result，並同步產生 1 位元 Zero 旗標（結果全為 0 時 Zero = 1）。',
    destination:
      'ALU result 同時送往 Data Memory 的 Address 埠與 MemtoReg MUX(0)；Zero 訊號送往分支判斷用的 AND Gate。',
    usedBy: ['add', 'lw', 'sw', 'beq'],
    usedByNote: 'add 做加法；lw/sw 算位址（加法）；beq 做減法並輸出 Zero 旗標。',
    textbookRef: '圖 4.7b（p.277）、ALU 控制表（p.283）',
  },
  {
    id: 'data-mem',
    canvasIds: ['data-mem'],
    englishName: 'Data Memory',
    chineseName: '資料記憶體',
    category: 'state',
    whyNeeded:
      '暫存器數量有限（僅 32 個），大量陣列、結構體與主程式資料必須存放在主記憶體中。資料記憶體負責執行 lw（讀出資料）與 sw（寫入資料）的記憶體存取。',
    inputs: '32 位元 Address、32 位元 Write data，以及 MemRead、MemWrite 兩條控制訊號。',
    dataSource: 'Address 來自 ALU result；Write data 來自 Registers 的 Read data 2；MemRead 與 MemWrite 來自 Control。',
    operation:
      '當 MemRead = 1 時，讀取 Address 對應位址的 32 位元資料並輸出至 Read data；當 MemWrite = 1 時，在時脈邊緣將 Write data 寫入該位址。若兩者皆為 0（如 add、beq），記憶體不進行讀寫，避免讀取無效位址或破壞資料。',
    destination: 'Read data 送往 MemtoReg MUX 的 1 號輸入端。',
    usedBy: ['lw', 'sw'],
    usedByNote: '僅 lw（讀取）與 sw（寫入）真正使用；add 與 beq 時 MemRead = 0、MemWrite = 0。',
    textbookRef: '圖 4.8a（p.278）',
  },
  {
    id: 'mux',
    canvasIds: ['mux-regdst', 'mux-alusrc', 'mux-memtoreg', 'mux-pcsrc'],
    englishName: 'MUX (Multiplexer)',
    chineseName: '多工器（資料選擇器）',
    category: 'combinational',
    whyNeeded:
      '單週期資料通道為了共用元件（例如共用單一暫存器檔案、單一 ALU 與單一 PC 輸入），多個元件的輸入端在不同指令下會來自兩種不同來源。數位電路不能直接把兩條輸出線短接，必須用 MUX 依控制訊號擇一導通。',
    inputs: '兩條資料輸入線（標示為 0 與 1）與一條 1 位元選擇控制線（RegDst、ALUSrc、MemtoReg 或 PCSrc）。',
    dataSource:
      '全圖共有 4 個二對一 MUX：① RegDst MUX（選 rt[20–16] 或 rd[15–11]）；② ALUSrc MUX（選 Read data 2 或 Sign-extend）；③ MemtoReg MUX（注意課本上方為 1=Memory、下方為 0=ALU）；④ PCSrc MUX（選 0=PC+4 或 1=Branch target）。',
    operation: '組合邏輯選擇器：控制線為 0 時輸出 0 號輸入端資料；控制線為 1 時輸出 1 號輸入端資料。',
    destination: '分別送往 Write register、ALU 第二輸入、Registers Write data 與 PC 輸入端。',
    usedBy: ['add', 'lw', 'sw', 'beq'],
    usedByNote: '所有指令都依賴這 4 個多工器切換正確路徑（即使某些 MUX 在不寫回時為 Don\'t Care）。',
    textbookRef: '圖 4.2（p.270）、圖 4.10（p.281）、圖 4.15（p.287）、圖 4.17（p.289）',
  },
  {
    id: 'sign-extend',
    canvasIds: ['sign-extend'],
    englishName: 'Sign-extend',
    chineseName: '符號延伸單元',
    category: 'combinational',
    whyNeeded:
      'I 型指令（lw、sw、beq）中的偏移量欄位只有 16 位元，但 ALU 與分支加法器都是 32 位元寬度。此外偏移量可能是負數（二補數，如往回跳的迴圈 beq），因此不能直接補 0，必須保留正負號擴充至 32 位元。',
    inputs: '指令最低 16 位元 Instruction[15–0]（16-bit 二補數有號整數）。',
    dataSource: '來自 Instruction Memory 輸出的低 16 位元。',
    operation:
      '將第 15 位元（符號位元 MSB）複製到高位元 [31–16]，低位元 [15–0] 維持不變。正數高位補 16 個 0，負數高位補 16 個 1，數值完全不變。',
    destination: '32 位元輸出同時送往：① ALUSrc MUX(1)（供 lw/sw 計算位址）；② Shift left 2（供 beq 計算分支位址）。',
    usedBy: ['lw', 'sw', 'beq'],
    usedByNote: 'lw/sw 用它產生位元組偏移量；beq 用它產生有號字組偏移量（支援負數往回跳）；add 不使用其輸出。',
    textbookRef: '圖 4.8b（p.278）',
  },
  {
    id: 'shift-left-2',
    canvasIds: ['shift-left-2'],
    englishName: 'Shift left 2',
    chineseName: '左移 2 位元單元',
    category: 'combinational',
    whyNeeded:
      'MIPS 指令固定為 4 位元組（1 word）對齊，因此 beq 指令的 16 位元偏移欄位存放的是「字組數（word offset）」而非位元組數，這樣可將分支範圍擴大 4 倍。計算實際記憶體位址前必須乘以 4，即二進位左移 2 位元。',
    inputs: '經過符號延伸後的 32 位元偏移量。',
    dataSource: '來自 Sign-extend 的 32 位元輸出。',
    operation: '單純的硬體繞線：捨棄最高 2 位元，其餘向左移 2 格並在最低 2 位元補上 00（相當於有號數乘以 4）。',
    destination: '送往右上方分支目標加法器（Branch Adder）的第二輸入端。',
    usedBy: ['beq'],
    usedByNote: '在基本單週期架構（圖 4.17）中僅 beq 使用（圖 4.24 的 Jump 則有另一個獨立的 26→28 位元 Shift left 2）。',
    textbookRef: '圖 4.9（p.279）',
  },
  {
    id: 'adder',
    canvasIds: ['add-pc4', 'add-branch'],
    englishName: 'Add (Dedicated Adders)',
    chineseName: '專用加法器（PC+4 與分支加法器）',
    category: 'combinational',
    whyNeeded:
      '單週期 CPU 中，主 ALU 在同一個時脈週期已被指令本身的運算佔用（例如 beq 要用主 ALU 做減法比較），無法再同時計算 PC+4 和分支目標位址，因此必須配置兩個固定只做加法的專用加法器。',
    inputs:
      '① 左上 PC+4 加法器：接收目前 PC 與常數 4；② 右上分支目標加法器：接收 PC+4 與 Shift left 2 輸出的位元組偏移量。',
    dataSource: 'PC+4 加法器來自 PC 與常數 4；分支加法器來自 PC+4 加法器輸出與 Shift left 2 輸出。',
    operation: '固定執行 32 位元加法，不需要任何控制訊號。分別輸出 PC + 4 與 (PC + 4) + (SignExt(imm) × 4)。',
    destination: 'PC+4 送往分支加法器與 PCSrc MUX(0)；分支目標位址送往 PCSrc MUX(1)。',
    usedBy: ['add', 'lw', 'sw', 'beq'],
    usedByNote: '所有指令都用 PC+4 加法器；分支加法器結果僅在 beq 成立（PCSrc=1）時被選用。',
    textbookRef: '圖 4.5c、圖 4.6（p.275）、圖 4.9（p.279）',
  },
  {
    id: 'control',
    canvasIds: ['control'],
    englishName: 'Control (Main Control Unit)',
    chineseName: '主控制單元',
    category: 'control',
    whyNeeded:
      '資料通道的各個元件本身不知道目前執行的是 add、lw、sw 還是 beq。主控制單元負責解讀指令最高 6 位元 opcode，統一指揮所有多工器、記憶體、暫存器寫入與 ALUOp，讓同一套硬體能執行不同指令。',
    inputs: '指令最高 6 位元運作碼 Instruction[31–26]（即 Op[5:0]）。',
    dataSource: '來自 Instruction Memory 輸出的 [31–26] 位元欄位。',
    operation:
      '純組合邏輯解碼器（對應圖 4.22 真值表），僅依據 6 位元 opcode 即同時產生 9 位元控制訊號：RegDst、Branch、MemRead、MemtoReg、ALUOp(2-bit)、MemWrite、ALUSrc、RegWrite（圖 4.24 另增 Jump）。',
    destination:
      '分別送往 RegDst MUX、AND Gate、Data Memory (MemRead/MemWrite)、MemtoReg MUX、ALU Control (ALUOp)、ALUSrc MUX 與 Registers (RegWrite)。',
    usedBy: ['add', 'lw', 'sw', 'beq'],
    usedByNote: '所有指令皆由主控制單元解碼產生對應的控制訊號組合。',
    textbookRef: '圖 4.16（p.288）、圖 4.17（p.289）、圖 4.18（p.290）、圖 4.22（p.293）',
  },
  {
    id: 'alu-control',
    canvasIds: ['alu-control'],
    englishName: 'ALU Control',
    chineseName: 'ALU 控制單元（次級解碼器）',
    category: 'control',
    whyNeeded:
      '採用兩階層解碼（multiple-level decoding）設計：R 型指令的 opcode 都是 000000，必須看低 6 位元 funct 才知道要做 add 還是 sub；把 funct 解碼獨立給小型的 ALU Control，可大幅縮小主控制單元體積並加快解碼速度。',
    inputs: '來自 Control 的 2 位元 ALUOp，以及來自指令的 6 位元功能碼 Instruction[5–0]（funct）。',
    dataSource: 'ALUOp 來自 Control；Instruction[5–0] 來自 Instruction Memory（從 [15–0] 分支）。',
    operation:
      '依圖 4.12 / 4.13 真值表：ALUOp=00 時忽略 funct 直接輸出 0010 (ADD)；ALUOp=01 時忽略 funct 直接輸出 0110 (SUB)；ALUOp=10 時解析 funct 輸出對應 4 位元碼（如 add: 100000 → 0010）。',
    destination: '4 位元 ALU 控制訊號直接送入 ALU 的控制埠。',
    usedBy: ['add', 'lw', 'sw', 'beq'],
    usedByNote: '所有四種指令皆需 ALU Control 產生正確的 4 位元 ALU 控制碼（注意：不要把 2 位元 ALUOp 與 4 位元 ALU Control 輸出混淆）。',
    textbookRef: '圖 4.12（p.284）、圖 4.13（p.285）',
  },
  {
    id: 'and-gate',
    canvasIds: ['and-gate'],
    englishName: 'AND Gate (Branch Logic)',
    chineseName: '分支判斷 AND 閘',
    category: 'control',
    whyNeeded:
      '即使主控制單元判斷目前是 beq 指令（Branch = 1），也必須等到兩個暫存器實際相減結果為 0（Zero = 1）才能真正跳躍；反之非分支指令（如 add 恰好算出 0，Zero = 1）絕不能跳躍。因此必須將兩個條件做邏輯 AND。',
    inputs: '兩條 1 位元訊號：來自 Control 的 Branch，以及來自 ALU 的 Zero。',
    dataSource: '上方輸入來自 Control 的 Branch；下方輸入來自 ALU 的 Zero 輸出。',
    operation: '執行邏輯及運算：PCSrc = Branch AND Zero。唯獨「目前是分支指令」且「比較結果相等」同時成立時，輸出才為 1。',
    destination: '輸出稱為 PCSrc（衍生控制訊號，並非直接由 Control 輸出），送往右上角 PCSrc MUX 的選擇端。',
    usedBy: ['add', 'lw', 'sw', 'beq'],
    usedByNote: '所有指令都會經過它產生 PCSrc：非 beq 指令因 Branch=0 使 PCSrc 必為 0；beq 則依 Zero 決定 PCSrc 為 0 或 1。',
    textbookRef: '圖 4.17（p.289）文字說明',
  },
  {
    id: 'zero',
    canvasIds: ['zero'],
    englishName: 'Zero (ALU Zero Output)',
    chineseName: 'ALU 零旗標輸出',
    category: 'signal',
    whyNeeded:
      'beq 指令需要知道兩個暫存器是否相等。硬體不需要額外做一顆獨立比較器，只要讓 ALU 執行減法（A − B），再偵測 32 位元結果是否全部為 0（NOR 運算），就能用單一 1 位元訊號回報「相等與否」。',
    inputs: '由 ALU 內部 32 位元運算結果直接偵測產生。',
    dataSource: '來自 ALU 的專屬 1 位元狀態輸出埠（位於 ALU 結果上方）。',
    operation: '當 ALU 運算結果等於 0 時，Zero = 1；結果非 0 時，Zero = 0。注意：任何指令執行 ALU 都會即時產生 Zero，只是非分支指令不理會它。',
    destination: '送往分支判斷 AND Gate 的下方輸入端，與 Branch 共同決定 PCSrc。',
    usedBy: ['beq'],
    usedByNote: '雖每次 ALU 運算皆會產生，但僅在 beq（Branch = 1）時才會實際影響 PCSrc 與下一個 PC。',
    textbookRef: '圖 4.7b（p.277）、圖 4.9（p.279）、圖 4.17（p.289）',
  },
];

export function findComponentByCanvasId(canvasId: ComponentId): ComponentInfo {
  const found = COMPONENTS_DATA.find((c) => c.canvasIds.includes(canvasId));
  return found ?? COMPONENTS_DATA[0];
}

export function findComponentByGroup(groupKey: ComponentGroupKey): ComponentInfo {
  return COMPONENTS_DATA.find((c) => c.id === groupKey) ?? COMPONENTS_DATA[0];
}
