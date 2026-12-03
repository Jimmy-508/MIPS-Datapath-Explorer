import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, HelpCircle, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DEFAULT_INSTRUCTIONS } from '../../data/instructionsData';
import { simulateSingleCycle } from '../../engine/simulator';
import { InstructionConfig, InstructionKind } from '../../types/mips';
import { ScrollableNav } from '../common/ScrollableNav';
import { DatapathCanvas } from '../svg/DatapathCanvas';
import { FullDatapathSvg } from '../svg/FullDatapathSvg';
import { Fig418Table } from '../tables/TextbookTables';
import {
  InteractiveAluSrcLabSvg,
  InteractiveBranchAndSvg,
  Layer1GoalSvg,
  Layer2DataFlowSvg,
} from './BeginnerVisuals';

interface BeginnerInstructionCourseProps {
  instructionKind: InstructionKind;
  onNextInstruction?: (next: InstructionKind) => void;
  onOpenAdvanced?: () => void;
}

interface LessonSlide {
  layer: 1 | 2 | 3 | 4 | 5;
  layerLabel: string;
  question: string;
  explanation: string;
  helpTitle: string;
  helpBody: string;
  kind:
    | 'goal'
    | 'dataflow'
    | 'hardware'
    | 'alusrc-q'
    | 'alusrc-mux'
    | 'alusrc-origin'
    | 'other-signals'
    | 'sw-dontcare'
    | 'beq-and'
    | 'full-circuit';
}

const NEXT_MAP: Record<InstructionKind, InstructionKind | null> = {
  add: 'lw',
  lw: 'sw',
  sw: 'beq',
  beq: null,
};

export const BeginnerInstructionCourse: React.FC<BeginnerInstructionCourseProps> = ({
  instructionKind,
  onNextInstruction,
  onOpenAdvanced,
}) => {
  const [config, setConfig] = useState<InstructionConfig>(
    DEFAULT_INSTRUCTIONS[instructionKind]
  );
  const [slideIdx, setSlideIdx] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const [showStateTweak, setShowStateTweak] = useState(false);

  // Interactive lab toggles inside Layer 4
  const [aluSrcChoice, setAluSrcChoice] = useState<0 | 1>(0);
  const [swRegDstChoice, setSwRegDstChoice] = useState<0 | 1>(0);
  const [swMemToRegChoice, setSwMemToRegChoice] = useState<0 | 1>(0);
  const [beqBranchToggle, setBeqBranchToggle] = useState<0 | 1>(1);
  const [beqScenario, setBeqScenario] = useState<'equal' | 'not-equal' | 'negative'>('equal');

  useEffect(() => {
    setConfig(DEFAULT_INSTRUCTIONS[instructionKind]);
    setSlideIdx(0);
    setShowHelp(false);
    setShowStateTweak(false);
    setAluSrcChoice(instructionKind === 'lw' || instructionKind === 'sw' ? 0 : 1);
    setBeqBranchToggle(1);
    setBeqScenario('equal');
  }, [instructionKind]);

  const sim = useMemo(() => simulateSingleCycle(config), [config]);

  const applyBeqScenario = (sc: 'equal' | 'not-equal' | 'negative') => {
    setBeqScenario(sc);
    const base = DEFAULT_INSTRUCTIONS.beq;
    if (sc === 'equal') {
      setConfig({
        ...base,
        immediate: 3,
        assembly: 'beq $s1, $s2, 3',
        initialRegisters: { ...base.initialRegisters, $s1: 20, $s2: 20 },
      });
    } else if (sc === 'not-equal') {
      setConfig({
        ...base,
        immediate: 3,
        assembly: 'beq $s1, $s2, 3',
        initialRegisters: { ...base.initialRegisters, $s1: 20, $s2: 15 },
      });
    } else {
      setConfig({
        ...base,
        immediate: -2,
        assembly: 'beq $s1, $s2, -2',
        initialRegisters: { ...base.initialRegisters, $s1: 20, $s2: 20 },
      });
    }
  };

  // Dynamically generate ALL slide copy from live `sim` (Section 14: zero hardcoded stale values!)
  const slides: LessonSlide[] = useMemo(() => {
    if (instructionKind === 'add') {
      return [
        {
          layer: 1,
          layerLabel: '第一層：指令想完成什麼？',
          question: `${config.assembly} 想完成什麼事情？`,
          explanation: `先看結果，不看電路：把 ${config.rsName}（目前是 ${sim.readData1}）和 ${config.rtName}（目前是 ${sim.readData2}）相加得到 ${sim.aluResult}，存進 ${config.rdName}。`,
          helpTitle: '用日常算式理解 add',
          helpBody: `就像寫程式裡的「${config.rdName} = ${config.rsName} + ${config.rtName}」。目前是 ${sim.readData1} + ${sim.readData2} = ${sim.aluResult}，完成後下一條指令位址是 PC + 4 = ${sim.nextPc}。`,
          kind: 'goal',
        },
        {
          layer: 2,
          layerLabel: '第二層：資料如何移動？',
          question: `數字 ${sim.readData1} 和 ${sim.readData2} 是怎麼移動到 ${config.rdName} 的？`,
          explanation: `暫存器讀出 ${sim.readData1} 與 ${sim.readData2} → 送進加法運算算出 ${sim.aluResult} → 繞過資料記憶體，直接寫回 ${config.rdName}。`,
          helpTitle: '為什麼沒有碰到資料記憶體？',
          helpBody: `因為 add 的兩個輸入和輸出全都在 CPU 內部的暫存器裡，完全不需要讀寫外部主記憶體。`,
          kind: 'dataflow',
        },
        {
          layer: 3,
          layerLabel: '第三層：需要哪些硬體元件？',
          question: '要完成這個流程，硬體必須具備哪四個核心角色？',
          explanation: `① Instruction Memory 讀出指令並分出暫存器編號（rs=${config.rsName}, rt=${config.rtName}, rd=${config.rdName}）；② Registers 讀出數值 ${sim.readData1}、${sim.readData2}；③ ALU 算出 ${sim.aluResult}；④ PC + 4 加法器算出下一條位址 ${sim.pcPlus4}。`,
          helpTitle: '暫存器編號 vs 暫存器數值',
          helpBody: `指令裡寫的是「5 位元編號（例如 ${config.rsName} 是 ${config.rs} 號）」，送進 Registers 後才會吐出裡面的 32 位元數值 ${sim.readData1}。`,
          kind: 'hardware',
        },
        {
          layer: 4,
          layerLabel: '第四層：控制訊號（ALUSrc）',
          question: `ALU 第二個輸入應該選暫存器 ${config.rtName}（${sim.readData2}），還是指令立即值？`,
          explanation: `點點看下方的 0 與 1！add 要把兩個暫存器相加，所以必須選 0 號輸入（${sim.readData2}）。控制這個選擇器的訊號就叫 ALUSrc。`,
          helpTitle: 'ALUSrc = ALU Source',
          helpBody: `ALUSrc = 0 選暫存器 Read data 2（${sim.readData2}），算出正確的 ${sim.readData1 + sim.readData2}；若誤切到 1 會把指令低 16 位元當數字加進來而算錯！`,
          kind: 'alusrc-mux',
        },
        {
          layer: 4,
          layerLabel: '第四層：訊號從哪裡來？（因果鏈）',
          question: '誰決定 ALUSrc = 0，又怎麼指定 ALU 做「加法」與寫回 rd？',
          explanation: `主控制單元 Control 讀取 opcode (${sim.opcodeBin}) 知道是 R 型指令，立刻送出：ALUSrc = 0、RegDst = 1（選 rd=${config.rdName}）、MemtoReg = 0（選 ALU 結果）、RegWrite = 1，以及 ALUOp = 10 交由 ALU Control 查閱 funct (${sim.functBin}) 輸出 0010 (ADD)。`,
          helpTitle: '記住兩階層解碼的分工',
          helpBody: `Control 只看前 6 位元 opcode，輸出 2 位元 ALUOp = 10；ALU Control 再搭配後 6 位元 funct = ${sim.functBin}，輸出 4 位元 0010 告訴 ALU 做加法。`,
          kind: 'alusrc-origin',
        },
        {
          layer: 5,
          layerLabel: '第五層：完整課本電路圖對照',
          question: `把剛學會的元件放回課本完整電路圖（圖 4.19）`,
          explanation: `現在回頭看完整圖，你已經能沿著藍色資料線、橘色控制線與綠色寫回線，一眼讀懂 ${config.assembly} 如何在一週期內完成 ${config.rdName} ← ${sim.aluResult} 與 PC ← ${sim.nextPc}！`,
          helpTitle: '單週期重要觀念',
          helpBody: `前面分步看只是方便理解順序；真實單週期 CPU 中，所有組合邏輯在同一時脈週期並行傳遞，最後於時脈邊緣同步更新 ${config.rdName} 與 PC。`,
          kind: 'full-circuit',
        },
      ];
    }

    if (instructionKind === 'lw') {
      return [
        {
          layer: 1,
          layerLabel: '第一層：指令想完成什麼？',
          question: `${config.assembly} 想完成什麼事情？`,
          explanation: `先把基底 ${config.rsName}（${sim.readData1}）加上偏移 ${sim.signExtendedImm} 算出記憶體門牌「${sim.aluResult}」，再去該位址讀出裡面的資料「${sim.memReadValue ?? 0}」，存進 ${config.rtName}。`,
          helpTitle: '最關鍵區分：位址 vs 資料',
          helpBody: `${sim.aluResult} 是記憶體的「門牌位址」，並不是最後存入 ${config.rtName} 的數字！真正存進 ${config.rtName} 的是 Memory[${sim.aluResult}] 裡面的 ${sim.memReadValue ?? 0}。`,
          kind: 'goal',
        },
        {
          layer: 2,
          layerLabel: '第二層：資料如何移動？',
          question: `從 ${config.rsName}=${sim.readData1} 到 ${config.rtName}=${sim.memReadValue ?? 0}，資訊經過哪四站？`,
          explanation: `基底 ${sim.readData1} 與偏移 ${sim.signExtendedImm} → 算出「位址 ${sim.aluResult}」→ 進入資料記憶體讀出「資料 ${sim.memReadValue ?? 0}」→ 寫回暫存器 ${config.rtName}。`,
          helpTitle: '為什麼偏移量需要先經過符號延伸？',
          helpBody: `指令中的偏移量只有 16 位元（可能是正數也可能是負數），必須經過 Sign-extend 保留正負號擴充成 32 位元，才能與 32 位元的 ${sim.readData1} 相加。`,
          kind: 'dataflow',
        },
        {
          layer: 3,
          layerLabel: '第三層：需要哪些硬體元件？',
          question: 'ALU 算出位址後，還需要哪兩個關鍵硬體把資料送回暫存器？',
          explanation: `① Sign-extend 把 16 位元偏移 ${sim.signExtendedImm} 擴充為 32 位元；② ALU 算出位址 ${sim.aluResult}；③ Data Memory 依位址讀出 ${sim.memReadValue ?? 0}；④ 寫回多工器把「記憶體輸出 ${sim.memReadValue ?? 0}」而不是「位址 ${sim.aluResult}」送回 Registers。`,
          helpTitle: '這就是為什麼 lw 是最慢的指令',
          helpBody: `lw 同時串聯了指令記憶體、暫存器、ALU、資料記憶體、再寫回暫存器，是單週期 CPU 最長的關鍵路徑。`,
          kind: 'hardware',
        },
        {
          layer: 4,
          layerLabel: '第四層 A：提出問題（尚未引入訊號名）',
          question: `要計算記憶體位址，${sim.readData1} 應該加上 ${config.rtName} 舊值（${sim.readData2}），還是加上偏移量（${sim.signExtendedImm}）？`,
          explanation: `先自己動手切換 0 和 1！選 0 會算出錯誤位址 ${sim.readData1 + sim.readData2}；只有選 1 加上偏移量 ${sim.signExtendedImm}，才能得到正確的記憶體位址 ${sim.aluResult}。`,
          helpTitle: '為什麼這裡一定需要選擇器（MUX）？',
          helpBody: `因為 add 要加「暫存器（0 號輸入）」，但 lw 要加「偏移量（1 號輸入）」，同一顆 ALU 的第二輸入必須靠 MUX 切換來源。`,
          kind: 'alusrc-q',
        },
        {
          layer: 4,
          layerLabel: '第四層 B：引入 ALUSrc 與追蹤來源',
          question: '控制這個 MUX 的訊號叫 ALUSrc — 它是從哪裡來的？',
          explanation: `Control 讀取 lw 的 opcode (${sim.opcodeBin})，透過橘色控制線送出 ALUSrc = 1 到 MUX，讓藍色資料線上的偏移量 ${sim.signExtendedImm} 進入 ALU 算出位址 ${sim.aluResult}！`,
          helpTitle: '看懂橘線與藍線的分工',
          helpBody: `橘色線（ALUSrc = 1）只負責指揮 MUX 選 1 號入口；真正送進 ALU 參與加法的是藍色線上的數值 ${sim.signExtendedImm}。`,
          kind: 'alusrc-origin',
        },
        {
          layer: 4,
          layerLabel: '第四層 C：lw 的其他四個關鍵控制訊號',
          question: '算出位址後，哪四個控制訊號確保「讀出記憶體並寫進 rt」？',
          explanation: `① ALUOp = 00（直接指定 ADD，不看 funct）；② MemRead = 1（啟用記憶體讀取，MemWrite = 0）；③ MemtoReg = 1（寫回 MUX 上方 1 號輸入選記憶體資料 ${sim.memReadValue ?? 0}）；④ RegDst = 0（選 rt=${config.rtName}）且 RegWrite = 1。`,
          helpTitle: '若 MemtoReg 設錯為 0 會發生什麼事？',
          helpBody: `如果 MemtoReg = 0，寫回 ${config.rtName} 的會變成 ALU 算出的門牌位址「${sim.aluResult}」，而不是記憶體裡的資料「${sim.memReadValue ?? 0}」！`,
          kind: 'other-signals',
        },
        {
          layer: 5,
          layerLabel: '第五層：完整課本電路圖對照',
          question: `在課本完整電路圖（圖 4.20）中一眼追蹤 ${config.assembly}`,
          explanation: `對照你在前四層學會的路徑：PC → 指令記憶體 → Sign-extend & Registers → ALUSrc(1) → ALU(${sim.aluResult}) → Data Memory(${sim.memReadValue ?? 0}) → MemtoReg(1) → ${config.rtName}！`,
          helpTitle: '檢查表',
          helpBody: `lw 標準設定：RegDst=0、ALUSrc=1、MemtoReg=1、RegWrite=1、MemRead=1、MemWrite=0、Branch=0、ALUOp=00。`,
          kind: 'full-circuit',
        },
      ];
    }

    if (instructionKind === 'sw') {
      return [
        {
          layer: 1,
          layerLabel: '第一層：指令想完成什麼？',
          question: `${config.assembly} 想完成什麼事情？`,
          explanation: `用 ${config.rsName}（${sim.readData1}）加偏移 ${sim.signExtendedImm} 算出目標位址「${sim.aluResult}」，再把暫存器 ${config.rtName} 裡面的資料「${sim.readData2}」寫進 Memory[${sim.aluResult}]。`,
          helpTitle: 'sw 與 lw 方向完全相反',
          helpBody: `lw 是「記憶體 → 暫存器」，sw 是「暫存器 → 記憶體」。sw 執行完畢後，所有暫存器的值都必須維持不變！`,
          kind: 'goal',
        },
        {
          layer: 2,
          layerLabel: '第二層：資料如何移動？',
          question: '為什麼 sw 需要「兩條分開的路線」同時抵達資料記憶體？',
          explanation: `寫入記憶體同時需要兩個資訊：路線 A（藍色）算「寫去哪個門牌（${sim.aluResult}）」，路線 B（綠色）從 ${config.rtName} 繞過 ALU 直接搬運「要寫的數字（${sim.readData2}）」！`,
          helpTitle: '考試最常考的細節',
          helpBody: `即使 ALUSrc = 1 讓 ALU 改收偏移量 ${sim.signExtendedImm}，暫存器 Read data 2（${sim.readData2}）在進 MUX 前就有分線，仍會順利抵達 Data Memory 的 Write data！`,
          kind: 'dataflow',
        },
        {
          layer: 3,
          layerLabel: '第三層：需要哪些硬體元件？',
          question: 'sw 用到了哪些硬體？又刻意「關閉」了哪個硬體的寫入？',
          explanation: `sw 使用 Sign-extend 與 ALU 算位址 ${sim.aluResult}，啟用 Data Memory 寫入（MemWrite = 1），並且「關閉」暫存器檔案寫入（RegWrite = 0）與記憶體讀取（MemRead = 0）。`,
          helpTitle: '如果忘記關閉 RegWrite 會怎樣？',
          helpBody: `若 RegWrite 誤設為 1，暫存器就會被無效數值意外覆寫，破壞程式原本的變數內容！`,
          kind: 'hardware',
        },
        {
          layer: 4,
          layerLabel: '第四層：親手驗證 Don\'t Care (X)',
          question: '為什麼課本表格中 sw 的 RegDst 和 MemtoReg 都寫「X」？',
          explanation: `因為 RegWrite = 0 已經鎖死暫存器不寫入！試試看切換下面的 RegDst 與 MemtoReg（0 或 1），你會發現無論怎麼切，Memory[${sim.aluResult}] = ${sim.readData2} 且暫存器完全不受影響！`,
          helpTitle: 'X 不是「第三種電壓」或「遺失訊號」',
          helpBody: `在數位邏輯中，X（Don't Care）代表「只要其他訊號正確（這裡是 RegWrite = 0），此腳位設 0 或 1 結果都一樣正確」，能幫助化簡控制單元邏輯閘。`,
          kind: 'sw-dontcare',
        },
        {
          layer: 5,
          layerLabel: '第五層：完整課本電路圖對照（補充圖 S1）',
          question: `在完整架構圖（補充圖 S1）上追蹤 ${config.assembly}`,
          explanation: `課本只畫了圖 4.19/4.20/4.21，本系統特別依圖 4.17 拓樸補繪獨立的 sw 執行路徑（標記為補充圖 S1，不冒用課本圖號），讓你一次看清「位址進 Address、Read data 2 進 Write data、寫回線不動作」！`,
          helpTitle: '檢查表',
          helpBody: `sw 標準設定：RegDst=X、ALUSrc=1、MemtoReg=X、RegWrite=0、MemRead=0、MemWrite=1、Branch=0、ALUOp=00。`,
          kind: 'full-circuit',
        },
      ];
    }

    // beq
    const eq = sim.zero === 1;
    return [
      {
        layer: 1,
        layerLabel: '第一層：指令想完成什麼？',
        question: `${config.assembly} 想完成什麼事情？`,
        explanation: `比較 ${config.rsName}（${sim.readData1}）與 ${config.rtName}（${sim.readData2}）：目前${eq ? `兩數相等，所以下一條跳往分支位址 ${sim.branchTarget}` : `兩數不相等，所以照常執行 PC + 4 = ${sim.pcPlus4}`}。（點下方按鈕切換三種情境！）`,
        helpTitle: '位移欄位 3 是「已編碼的字組位移」',
        helpBody: `機器碼的 16 位元位移欄位直接存「要跨過幾條指令（words）」，這裡用 ${sim.signExtendedImm} 代表跨過 ${sim.signExtendedImm} 條指令（即 ${sim.signExtendedImm} × 4 = ${sim.shiftedImm} bytes），並以 PC + 4（${sim.pcPlus4}）為基準相加。`,
        kind: 'goal',
      },
      {
        layer: 2,
        layerLabel: '第二層：資料如何移動？',
        question: 'beq 在同一個時脈週期內「同時並行」做哪兩件事？',
        explanation: `上方路徑先算好分支目標位址：${sim.pcPlus4} + (${sim.signExtendedImm} × 4) = ${sim.branchTarget}；下方路徑同時用減法 ${sim.readData1} − ${sim.readData2} = ${sim.aluResult} 判斷兩數相不相等（Zero = ${sim.zero}）！`,
        helpTitle: '為什麼要「左移 2 位元」並以「PC + 4」為基準？',
        helpBody: `每條 MIPS 指令佔 4 bytes，左移 2 位元相當於 ×4，可把分支跳躍範圍擴大 4 倍；而 PC + 4 已經在擷取階段順便算好了，直接當基準最省硬體，且正負位移皆適用！`,
        kind: 'dataflow',
      },
      {
        layer: 3,
        layerLabel: '第三層：需要哪些硬體元件？',
        question: '硬體不用另做比較器，怎麼用現有 ALU 判斷兩數相等？',
        explanation: `讓 ALU 執行「減法」（ALUOp = 01 → ALU Control = 0110）：若兩數相等，差值必為 0，ALU 的專屬 1 位元輸出「Zero」就會變成 1！同時用 Shift left 2 與專用分支加法器算出 ${sim.branchTarget}。`,
        helpTitle: '為什麼需要第二顆獨立加法器？',
        helpBody: `因為在單週期 CPU 裡，主 ALU 此刻正忙著做減法比較，無法分身去算分支目標位址，所以右上角需要一顆專用的 Add 加法器。`,
        kind: 'hardware',
      },
      {
        layer: 4,
        layerLabel: '第四層：關鍵考點（Branch、Zero、AND Gate 與 PCSrc）',
        question: '為什麼 Branch = 1 不代表「一定會跳躍」？PCSrc 是誰產生的？',
        explanation: `Branch = 1（來自 Control）只代表「目前這條是分支指令」，還必須經過 AND Gate 確認 ALU 的 Zero = 1（真的相等），才會產生衍生訊號 PCSrc = Branch AND Zero = ${sim.pcSrc} 來控制 PC MUX！`,
        helpTitle: '務必區分這三個不同訊號！',
        helpBody: `① Branch：Control 輸出（對 beq 永遠是 1）；② Zero：ALU 輸出（相等為 1，不等為 0）；③ PCSrc：AND Gate 輸出（並非 Control 直接輸出！）。`,
        kind: 'beq-and',
      },
      {
        layer: 5,
        layerLabel: '第五層：完整課本電路圖對照（圖 4.21）',
        question: `在課本完整電路圖（圖 4.21）上追蹤 ${config.assembly}`,
        explanation: `現在你可以輕鬆看懂圖 4.21：RegWrite = MemRead = MemWrite = 0，RegDst = MemtoReg = X，由 Branch(1) AND Zero(${sim.zero}) 決定 Next PC = ${sim.nextPc}！`,
        helpTitle: '檢查表',
        helpBody: `beq 標準設定：RegDst=X、ALUSrc=0、MemtoReg=X、RegWrite=0、MemRead=0、MemWrite=0、Branch=1、ALUOp=01（→ SUB 0110）。`,
        kind: 'full-circuit',
      },
    ];
  }, [instructionKind, config, sim]);

  const currentSlide = slides[Math.min(slideIdx, slides.length - 1)];
  const nextInst = NEXT_MAP[instructionKind];

  const goSlide = (idx: number) => {
    setShowHelp(false);
    setSlideIdx(Math.max(0, Math.min(slides.length - 1, idx)));
  };

  return (
    <div className="beginner-stage">
      {/* Single-Row Horizontal Scrollable Layer Progress Bar */}
      <ScrollableNav
        ariaLabel="指令五層學習階段"
        activeKey={currentSlide.layer}
        className="steps-scroll-wrap"
        listClassName="layer-stepper"
        fadeSurface="page"
      >
        {[
          { layer: 1, label: '1. 任務目標' },
          { layer: 2, label: '2. 資料移動' },
          { layer: 3, label: '3. 硬體元件' },
          { layer: 4, label: '4. 控制訊號' },
          { layer: 5, label: '5. 完整電路圖' },
        ].map((item) => {
          const firstIdx = slides.findIndex((s) => s.layer === item.layer);
          const isCurrent = currentSlide.layer === item.layer;
          const isDone = currentSlide.layer > item.layer;
          return (
            <button
              key={item.layer}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`layer-step-chip ${isCurrent ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
              onClick={() => firstIdx >= 0 && goSlide(firstIdx)}
            >
              {item.label}
            </button>
          );
        })}
      </ScrollableNav>

      {/* Main Single-Focus Stage */}
      <article className="focus-card">
        <div className="focus-meta-row">
          <div className="focus-meta-left">
            <span className="asm-pill mono">{config.assembly}</span>
            <span className="layer-pill">{currentSlide.layerLabel}</span>
            <span className="step-counter mono">
              {slideIdx + 1} / {slides.length}
            </span>
          </div>
          <div className="focus-meta-right">
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => setShowStateTweak((v) => !v)}
            >
              <SlidersHorizontal size={14} /> {showStateTweak ? '收合自訂數值' : '修改範例數值'}
            </button>
          </div>
        </div>

        {/* Optional collapsed-by-default numeric tweaker (so beginners aren't overwhelmed!) */}
        {showStateTweak && (
          <div className="inline-tweak-bar">
            <label>
              <span>PC</span>
              <input
                type="number"
                step={4}
                value={config.initialPc}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, initialPc: Number(e.target.value) || 0 }))
                }
              />
            </label>
            {config.format === 'I' && (
              <label>
                <span>{config.kind === 'beq' ? 'offset (words)' : 'offset (bytes)'}</span>
                <input
                  type="number"
                  value={config.immediate}
                  onChange={(e) => {
                    const v = Number(e.target.value) || 0;
                    setConfig((p) => ({
                      ...p,
                      immediate: v,
                      assembly:
                        p.kind === 'beq'
                          ? `beq ${p.rsName}, ${p.rtName}, ${v}`
                          : `${p.kind} ${p.rtName}, ${v}(${p.rsName})`,
                    }));
                  }}
                />
              </label>
            )}
            {Object.entries(config.initialRegisters).map(([reg, val]) => (
              <label key={reg}>
                <span className="mono">{reg}</span>
                <input
                  type="number"
                  value={val}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      initialRegisters: {
                        ...p.initialRegisters,
                        [reg]: Number(e.target.value) || 0,
                      },
                    }))
                  }
                />
              </label>
            ))}
            {(instructionKind === 'lw' || instructionKind === 'sw') && (
              <label>
                <span className="mono">Mem[{sim.aluResult}]</span>
                <input
                  type="number"
                  value={config.initialMemory[sim.aluResult] ?? 0}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      initialMemory: {
                        ...p.initialMemory,
                        [sim.aluResult]: Number(e.target.value) || 0,
                      },
                    }))
                  }
                />
              </label>
            )}
          </div>
        )}

        {/* Primary Learning Question */}
        <h2 className="focus-question">{currentSlide.question}</h2>

        {/* beq Quick Scenario Switcher */}
        {instructionKind === 'beq' && (
          <div className="stage-inline-controls mb-2">
            <button
              type="button"
              className={`stage-chip ${beqScenario === 'equal' ? 'is-active' : ''}`}
              onClick={() => applyBeqScenario('equal')}
            >
              相等跳躍（$s1=20, $s2=20, offset=3 → PC=1016）
            </button>
            <button
              type="button"
              className={`stage-chip ${beqScenario === 'not-equal' ? 'is-active' : ''}`}
              onClick={() => applyBeqScenario('not-equal')}
            >
              不相等不跳躍（$s1=20, $s2=15 → PC=1004）
            </button>
            <button
              type="button"
              className={`stage-chip ${beqScenario === 'negative' ? 'is-active' : ''}`}
              onClick={() => applyBeqScenario('negative')}
            >
              負數位移往回跳（offset=-2 → PC=996）
            </button>
          </div>
        )}

        {/* Central Visual Stage */}
        <div className="visual-stage">
          {currentSlide.kind === 'goal' && <Layer1GoalSvg sim={sim} />}
          {currentSlide.kind === 'dataflow' && <Layer2DataFlowSvg sim={sim} />}

          {currentSlide.kind === 'hardware' && (
            <div className="hw-cards-grid">
              {instructionKind === 'add' && (
                <>
                  <div className="hw-card tone-purple">
                    <div className="hw-card-en mono">Instruction Memory</div>
                    <div className="hw-card-zh">指令記憶體</div>
                    <div className="hw-card-io mono">輸入 PC={sim.pc} → 輸出 {config.assembly}</div>
                    <p>切出暫存器編號 rs={config.rsName}、rt={config.rtName}、rd={config.rdName} 與 funct={sim.functBin}。</p>
                  </div>
                  <div className="hw-card tone-blue">
                    <div className="hw-card-en mono">Registers</div>
                    <div className="hw-card-zh">暫存器檔案</div>
                    <div className="hw-card-io mono">讀出 {sim.readData1}, {sim.readData2} → 寫回 {config.rdName}={sim.aluResult}</div>
                    <p>同一週期能同時讀兩個暫存器並寫回一個結果暫存器。</p>
                  </div>
                  <div className="hw-card tone-green">
                    <div className="hw-card-en mono">ALU</div>
                    <div className="hw-card-zh">算術邏輯單元</div>
                    <div className="hw-card-io mono">{sim.readData1} + {sim.readData2} = {sim.aluResult}</div>
                    <p>收到 4 位元控制碼 0010 後執行加法，算出 {sim.aluResult}。</p>
                  </div>
                </>
              )}

              {instructionKind === 'lw' && (
                <>
                  <div className="hw-card tone-blue">
                    <div className="hw-card-en mono">Sign-extend</div>
                    <div className="hw-card-zh">符號延伸單元</div>
                    <div className="hw-card-io mono">16-bit ({sim.signExtendedImm}) → 32-bit ({sim.signExtendedImm})</div>
                    <p>將偏移量擴充成 32 位元並保留正負號，才能送入 32 位元 ALU。</p>
                  </div>
                  <div className="hw-card tone-blue">
                    <div className="hw-card-en mono">ALU（算位址）</div>
                    <div className="hw-card-zh">算術邏輯單元</div>
                    <div className="hw-card-io mono">{sim.readData1} + {sim.signExtendedImm} = 位址 {sim.aluResult}</div>
                    <p>注意！lw 的 ALU 算出的是記憶體門牌位址，不是最後的資料。</p>
                  </div>
                  <div className="hw-card tone-purple">
                    <div className="hw-card-en mono">Data Memory</div>
                    <div className="hw-card-zh">資料記憶體</div>
                    <div className="hw-card-io mono">Address={sim.aluResult} → Read data={sim.memReadValue ?? 0}</div>
                    <p>依位址讀出 {sim.memReadValue ?? 0}，最後經由寫回 MUX 送入 {config.rtName}。</p>
                  </div>
                </>
              )}

              {instructionKind === 'sw' && (
                <>
                  <div className="hw-card tone-blue">
                    <div className="hw-card-en mono">Sign-extend + ALU</div>
                    <div className="hw-card-zh">計算寫入位址</div>
                    <div className="hw-card-io mono">{sim.readData1} + {sim.signExtendedImm} = 位址 {sim.aluResult}</div>
                    <p>與 lw 完全相同的位址計算硬體，送入 Data Memory 的 Address 埠。</p>
                  </div>
                  <div className="hw-card tone-green">
                    <div className="hw-card-en mono">Registers Read data 2</div>
                    <div className="hw-card-zh">直達寫入資料埠</div>
                    <div className="hw-card-io mono">{config.rtName} ({sim.readData2}) → Write data</div>
                    <p>不經過 ALUSrc MUX，直接繞道把 {sim.readData2} 送往 Data Memory。</p>
                  </div>
                  <div className="hw-card tone-purple">
                    <div className="hw-card-en mono">Data Memory (MemWrite=1)</div>
                    <div className="hw-card-zh">寫入記憶體，關閉暫存器寫入</div>
                    <div className="hw-card-io mono">Mem[{sim.aluResult}] ← {sim.readData2}｜RegWrite=0</div>
                    <p>僅寫入資料記憶體，嚴禁修改任何暫存器。</p>
                  </div>
                </>
              )}

              {instructionKind === 'beq' && (
                <>
                  <div className="hw-card tone-blue">
                    <div className="hw-card-en mono">ALU（減法＋Zero）</div>
                    <div className="hw-card-zh">用減法判斷是否相等</div>
                    <div className="hw-card-io mono">{sim.readData1} − {sim.readData2} = {sim.aluResult} → Zero={sim.zero}</div>
                    <p>兩數相減若為 0，ALU 立即輸出 Zero = 1，省去額外比較器。</p>
                  </div>
                  <div className="hw-card tone-purple">
                    <div className="hw-card-en mono">Shift left 2 (×4)</div>
                    <div className="hw-card-zh">字組位移轉位元組</div>
                    <div className="hw-card-io mono">{sim.signExtendedImm} words × 4 = {sim.shiftedImm} bytes</div>
                    <p>每條 MIPS 指令 4 bytes，左移 2 位元將偏移量換算為位址差。</p>
                  </div>
                  <div className="hw-card tone-purple">
                    <div className="hw-card-en mono">Branch Adder</div>
                    <div className="hw-card-zh">專用分支目標加法器</div>
                    <div className="hw-card-io mono">{sim.pcPlus4} + ({sim.shiftedImm}) = {sim.branchTarget}</div>
                    <p>與主 ALU 並行運作，以 PC + 4 為基準預先算好跳躍目標。</p>
                  </div>
                </>
              )}
            </div>
          )}

          {(currentSlide.kind === 'alusrc-q' ||
            currentSlide.kind === 'alusrc-mux' ||
            currentSlide.kind === 'alusrc-origin') && (
            <div className="visual-inner">
              <InteractiveAluSrcLabSvg
                sim={sim}
                choice={
                  currentSlide.kind === 'alusrc-origin'
                    ? sim.standardSignals.ALUSrc
                    : aluSrcChoice
                }
                revealSignalName={currentSlide.kind !== 'alusrc-q'}
                showControlOrigin={currentSlide.kind === 'alusrc-origin'}
              />
              {currentSlide.kind !== 'alusrc-origin' && (
                <div className="stage-inline-controls">
                  <button
                    type="button"
                    className={`stage-chip ${aluSrcChoice === 0 ? 'is-active' : ''}`}
                    onClick={() => setAluSrcChoice(0)}
                  >
                    選 0：暫存器 {config.rtName}（{sim.readData2}）
                  </button>
                  <button
                    type="button"
                    className={`stage-chip ${aluSrcChoice === 1 ? 'is-active' : ''}`}
                    onClick={() => setAluSrcChoice(1)}
                  >
                    選 1：符號延伸偏移量（{sim.signExtendedImm}）
                  </button>
                </div>
              )}
            </div>
          )}

          {currentSlide.kind === 'other-signals' && (
            <div className="causal-4grid">
              <div className="causal-item">
                <div className="causal-badge mono">ALUOp = 00 → 0010</div>
                <h4>指定 ALU 做加法</h4>
                <p>lw 沒有 funct 欄位，主控制直接送 ALUOp = 00 通知 ALU Control 輸出 0010 (ADD)。</p>
              </div>
              <div className="causal-item">
                <div className="causal-badge mono">MemRead = 1, MemWrite = 0</div>
                <h4>只讀取、不覆寫記憶體</h4>
                <p>從位址 {sim.aluResult} 讀出 {sim.memReadValue ?? 0}，同時保護記憶體內容不被覆蓋。</p>
              </div>
              <div className="causal-item">
                <div className="causal-badge mono">MemtoReg = 1</div>
                <h4>寫回「資料」而非「位址」</h4>
                <p>右側 MUX 選上方 1 號輸入（記憶體資料 {sim.memReadValue ?? 0}），而不是下方 0 號（位址 {sim.aluResult}）。</p>
              </div>
              <div className="causal-item">
                <div className="causal-badge mono">RegDst = 0, RegWrite = 1</div>
                <h4>寫入目的暫存器 {config.rtName}</h4>
                <p>lw 是 I 型指令，目的暫存器在 rt [20–16]（對應 RegDst = 0），最後寫入 {config.rtName} = {sim.memReadValue ?? 0}。</p>
              </div>
            </div>
          )}

          {currentSlide.kind === 'sw-dontcare' && (
            <div className="visual-inner">
              <div className="dontcare-demo">
                <div className="dc-panel">
                  <div className="dc-row">
                    <span className="mono bold">RegWrite = 0（已鎖死不寫入暫存器）</span>
                    <span className="badge badge-control">標準鎖定</span>
                  </div>
                  <div className="dc-toggle-row">
                    <span>試著任意切換 RegDst：</span>
                    <button
                      type="button"
                      className={`stage-chip ${swRegDstChoice === 0 ? 'is-active' : ''}`}
                      onClick={() => setSwRegDstChoice(0)}
                    >
                      RegDst = 0
                    </button>
                    <button
                      type="button"
                      className={`stage-chip ${swRegDstChoice === 1 ? 'is-active' : ''}`}
                      onClick={() => setSwRegDstChoice(1)}
                    >
                      RegDst = 1
                    </button>
                  </div>
                  <div className="dc-toggle-row">
                    <span>試著任意切換 MemtoReg：</span>
                    <button
                      type="button"
                      className={`stage-chip ${swMemToRegChoice === 0 ? 'is-active' : ''}`}
                      onClick={() => setSwMemToRegChoice(0)}
                    >
                      MemtoReg = 0
                    </button>
                    <button
                      type="button"
                      className={`stage-chip ${swMemToRegChoice === 1 ? 'is-active' : ''}`}
                      onClick={() => setSwMemToRegChoice(1)}
                    >
                      MemtoReg = 1
                    </button>
                  </div>
                </div>
                <div className="dc-outcome">
                  <div className="dc-outcome-label">實際執行結果（完全不受影響！）</div>
                  <div className="dc-outcome-val mono">Memory[{sim.aluResult}] = {sim.readData2}</div>
                  <p className="small muted">
                    目前設定 RegDst={swRegDstChoice}, MemtoReg={swMemToRegChoice}，但因為 RegWrite=0，所有暫存器皆維持原值——這就是 Don&apos;t Care (X) 的真正意義！
                  </p>
                </div>
              </div>
            </div>
          )}

          {currentSlide.kind === 'beq-and' && (
            <div className="visual-inner">
              <InteractiveBranchAndSvg sim={sim} branchBit={beqBranchToggle} />
              <div className="stage-inline-controls">
                <button
                  type="button"
                  className={`stage-chip ${beqBranchToggle === 1 ? 'is-active' : ''}`}
                  onClick={() => setBeqBranchToggle(1)}
                >
                  Control: Branch = 1（標準 beq）
                </button>
                <button
                  type="button"
                  className={`stage-chip ${beqBranchToggle === 0 ? 'is-active' : ''}`}
                  onClick={() => setBeqBranchToggle(0)}
                >
                  試試把 Branch 誤設為 0（看相等時會怎樣）
                </button>
              </div>
            </div>
          )}

          {currentSlide.kind === 'full-circuit' && (
            <div className="full-bridge-wrap">
              <DatapathCanvas
                title={`完整課本電路圖對照：${config.assembly}`}
                subtitle="將前面學會的元件與配色放回圖 4.17 完整單週期資料通道（支援縮放、平移與全螢幕）"
                exportFilename={`mips-v2-${instructionKind}.svg`}
              >
                <FullDatapathSvg
                  caption={
                    instructionKind === 'add'
                      ? '圖 4.19 R 型指令（add）完整單週期路徑（課本 p.290）'
                      : instructionKind === 'lw'
                      ? '圖 4.20 載入指令（lw）完整單週期路徑（課本 p.291）'
                      : instructionKind === 'sw'
                      ? '補充圖 S1 儲存指令（sw）完整單週期路徑（依課本圖 4.17 補繪）'
                      : '圖 4.21 分支指令（beq）完整單週期路徑（課本 p.292）'
                  }
                  wireTones={sim.wireTones}
                  wireLabels={sim.wireLabels}
                  showValues={true}
                  animateFlow={true}
                  activeComponents={sim.activeComponents}
                  muxSelections={{
                    RegDst: sim.signals.RegDst,
                    ALUSrc: sim.signals.ALUSrc,
                    MemtoReg: sim.signals.MemtoReg,
                    PCSrc: sim.pcSrc,
                  }}
                />
              </DatapathCanvas>
              <div className="mt-2">
                <Fig418Table highlightKind={instructionKind} />
              </div>
            </div>
          )}
        </div>

        {/* Focused explanation */}
        <p className="focus-takeaway">{currentSlide.explanation}</p>

        {/* Visual Help Drawer */}
        {showHelp && (
          <div className="help-drawer">
            <div className="help-drawer-title">{currentSlide.helpTitle}</div>
            <p className="help-drawer-body">{currentSlide.helpBody}</p>
          </div>
        )}

        {/* Bottom 4-button navigation */}
        <div className="focus-footer">
          <div className="focus-footer-left">
            <button
              type="button"
              className="btn-secondary"
              disabled={slideIdx === 0}
              onClick={() => goSlide(slideIdx - 1)}
            >
              上一步
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => goSlide(0)}
            >
              <RotateCcw size={15} /> 重新開始
            </button>
            <button
              type="button"
              className={`btn-help ${showHelp ? 'is-active' : ''}`}
              onClick={() => setShowHelp((v) => !v)}
            >
              <HelpCircle size={15} /> 不懂這一步
            </button>
          </div>

          {slideIdx < slides.length - 1 ? (
            <button
              type="button"
              className="btn-primary btn-lg"
              onClick={() => goSlide(slideIdx + 1)}
            >
              下一步 <ArrowRight size={17} />
            </button>
          ) : nextInst && onNextInstruction ? (
            <button
              type="button"
              className="btn-primary btn-lg"
              onClick={() => onNextInstruction(nextInst)}
            >
              完成 {instructionKind}！接著學習 {nextInst} <ArrowRight size={17} />
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary btn-lg"
              onClick={onOpenAdvanced}
            >
              四條核心指令全數完成！前往控制訊號實驗室與考題練習 <ArrowRight size={17} />
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
