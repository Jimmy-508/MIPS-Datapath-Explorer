import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { CONTROL_SIGNALS_DATA, MAIN_CONTROL_ORDER } from '../../data/controlSignalsData';
import { EXAM_QUESTIONS } from '../../data/examQuestions';
import { simulateSingleCycle } from '../../engine/simulator';
import { BitFieldBar } from '../common/BitFieldBar';
import { ScrollableNav } from '../common/ScrollableNav';
import { DatapathCanvas } from '../svg/DatapathCanvas';
import { FullDatapathSvg } from '../svg/FullDatapathSvg';

type AnswerSignals = Record<
  'RegDst' | 'ALUSrc' | 'MemtoReg' | 'RegWrite' | 'MemRead' | 'MemWrite' | 'Branch' | 'ALUOp',
  string
>;

const EMPTY_SIGNALS: AnswerSignals = {
  RegDst: '',
  ALUSrc: '',
  MemtoReg: '',
  RegWrite: '',
  MemRead: '',
  MemWrite: '',
  Branch: '',
  ALUOp: '',
};

export const ExamPractice: React.FC = () => {
  const [qIdx, setQIdx] = useState(0);
  const [ansSignals, setAnsSignals] = useState<AnswerSignals>(EMPTY_SIGNALS);
  const [ansPaths, setAnsPaths] = useState<string[]>([]);
  const [ansAlu, setAnsAlu] = useState('');
  const [ansStateUpdate, setAnsStateUpdate] = useState('');
  const [ansNextPc, setAnsNextPc] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const question = EXAM_QUESTIONS[qIdx];
  const sim = useMemo(() => simulateSingleCycle(question.instruction), [question]);

  const resetQuestion = (nextIdx = qIdx) => {
    setQIdx(nextIdx);
    setAnsSignals(EMPTY_SIGNALS);
    setAnsPaths([]);
    setAnsAlu('');
    setAnsStateUpdate('');
    setAnsNextPc('');
    setSubmitted(false);
  };

  const togglePath = (id: string) => {
    if (submitted) return;
    setAnsPaths((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const expectedStateAnswer = useMemo(() => {
    if (sim.writtenRegister) {
      return {
        label: `寫回暫存器 ${sim.writtenRegister.name} 的最終數值（請填整數）`,
        expectedNum: sim.writtenRegister.newValue,
        desc: `${sim.writtenRegister.name} ← ${sim.writtenRegister.newValue}`,
      };
    }
    if (sim.writtenMemory) {
      return {
        label: `寫入 Memory[${sim.writtenMemory.address}] 的數值（請填整數）`,
        expectedNum: sim.writtenMemory.newValue,
        desc: `Memory[${sim.writtenMemory.address}] ← ${sim.writtenMemory.newValue}`,
      };
    }
    return {
      label: '本指令是否修改暫存器或記憶體？（若皆不修改請填 無）',
      expectedNum: null,
      desc: '無（RegWrite = 0 且 MemWrite = 0，不修改暫存器與記憶體）',
    };
  }, [sim]);

  const evaluation = useMemo(() => {
    if (!submitted) return null;

    const signalFeedback = MAIN_CONTROL_ORDER.map((sig) => {
      const expected = String(sim.standardSignals[sig]);
      const actual = ansSignals[sig];
      const ok = actual === expected;
      const meta = CONTROL_SIGNALS_DATA[sig].byInstruction[question.instruction.kind];
      return {
        sig,
        expected,
        actual: actual || '（未填）',
        ok,
        explanation: ok
          ? `正確：${meta.why}`
          : `應為 ${expected}（你填了 ${actual || '空白'}）。原因：${meta.why}；若誤設將導致：${meta.wrongImpact}`,
      };
    });

    const missingPaths = question.correctPathIds.filter((id) => !ansPaths.includes(id));
    const extraPaths = ansPaths.filter((id) => !question.correctPathIds.includes(id));
    const pathsOk = missingPaths.length === 0 && extraPaths.length === 0;

    const aluOk = ansAlu.trim() !== '' && Number(ansAlu.trim()) === sim.aluResult;
    const pcOk = ansNextPc.trim() !== '' && Number(ansNextPc.trim()) === sim.nextPc;

    let stateOk = false;
    if (expectedStateAnswer.expectedNum !== null) {
      stateOk =
        ansStateUpdate.trim() !== '' &&
        Number(ansStateUpdate.trim()) === expectedStateAnswer.expectedNum;
    } else {
      const normalized = ansStateUpdate.trim().toLowerCase();
      stateOk = ['無', 'none', '沒有', '不變', '0', '無變更'].includes(normalized);
    }

    const totalItems = signalFeedback.length + 4;
    const score =
      signalFeedback.filter((s) => s.ok).length +
      (pathsOk ? 1 : 0) +
      (aluOk ? 1 : 0) +
      (stateOk ? 1 : 0) +
      (pcOk ? 1 : 0);

    return {
      signalFeedback,
      pathsOk,
      missingPaths,
      extraPaths,
      aluOk,
      stateOk,
      pcOk,
      score,
      totalItems,
    };
  }, [submitted, sim, ansSignals, ansPaths, ansAlu, ansStateUpdate, ansNextPc, question, expectedStateAnswer]);

  return (
    <div className="quiz-layout">
      {/* Single-Row Horizontal Scrollable Question Selector */}
      <ScrollableNav
        ariaLabel="期末考練習題目切換"
        activeKey={qIdx}
        className="quiz-scroll-wrap"
        listClassName="quiz-selector"
        fadeSurface="page"
      >
        {EXAM_QUESTIONS.map((q, idx) => (
          <button
            key={q.id}
            type="button"
            role="tab"
            aria-selected={idx === qIdx}
            className={`pill-btn ${idx === qIdx ? 'is-active' : ''}`}
            onClick={() => resetQuestion(idx)}
          >
            <span className="badge-diff">{q.difficulty}</span> {q.title}
          </button>
        ))}
      </ScrollableNav>

      <div className="quiz-grid">
        {/* Left: Exam prompt + interactive answer form */}
        <div className="quiz-form-col">
          <div className="detail-card">
            <div className="quiz-prompt-head">
              <span className="asm-chip mono">{question.instruction.assembly}</span>
              <span className="badge badge-data">{question.difficulty}</span>
            </div>
            <p className="mt-1">{question.promptNote}</p>

            <div className="kv-grid mono mt-2">
              <div><span>初始 PC</span><strong>{question.instruction.initialPc}</strong></div>
              {Object.entries(question.instruction.initialRegisters).map(([k, v]) => (
                <div key={k}><span>{k}</span><strong>{v}</strong></div>
              ))}
              {(question.instruction.kind === 'lw' || question.instruction.kind === 'sw') && (
                <div>
                  <span>Mem[{sim.aluResult}]</span>
                  <strong>{question.instruction.initialMemory[sim.aluResult] ?? 0}</strong>
                </div>
              )}
            </div>
          </div>

          <BitFieldBar config={question.instruction} />

          {/* Step 1: Control Signals */}
          <div className="detail-card">
            <h4 className="card-heading">1. 填寫主控制單元訊號（需正確標示 X）</h4>
            <div className="quiz-sig-grid">
              {MAIN_CONTROL_ORDER.map((sig) => {
                const options =
                  sig === 'ALUOp'
                    ? ['00', '01', '10']
                    : sig === 'RegDst' || sig === 'MemtoReg'
                    ? ['0', '1', 'X']
                    : ['0', '1'];
                return (
                  <div key={sig} className="quiz-sig-item">
                    <span className="mono bold">{sig}</span>
                    <div className="quiz-opt-row">
                      {options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          className={`quiz-opt-btn mono ${
                            ansSignals[sig] === opt ? 'is-selected' : ''
                          }`}
                          onClick={() =>
                            setAnsSignals((prev) => ({ ...prev, [sig]: opt }))
                          }
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Active Datapath Selection */}
          <div className="detail-card">
            <h4 className="card-heading">2. 勾選本指令實際有效參與的資料通道</h4>
            <div className="quiz-check-list">
              {question.expectedPathOptions.map((opt) => (
                <label key={opt.id} className="quiz-check-row">
                  <input
                    type="checkbox"
                    disabled={submitted}
                    checked={ansPaths.includes(opt.id)}
                    onChange={() => togglePath(opt.id)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Step 3–5: Predict Numeric Results */}
          <div className="detail-card">
            <h4 className="card-heading">3. 預測執行結果（ALU、暫存器／記憶體更新、Next PC）</h4>
            <div className="quiz-input-stack">
              <label>
                <span>ALU 計算結果（十進位整數）</span>
                <input
                  type="number"
                  disabled={submitted}
                  placeholder="例如：30、1008 或 0"
                  value={ansAlu}
                  onChange={(e) => setAnsAlu(e.target.value)}
                />
              </label>
              <label>
                <span>{expectedStateAnswer.label}</span>
                <input
                  type="text"
                  disabled={submitted}
                  placeholder={expectedStateAnswer.expectedNum !== null ? '輸入整數' : '輸入 無'}
                  value={ansStateUpdate}
                  onChange={(e) => setAnsStateUpdate(e.target.value)}
                />
              </label>
              <label>
                <span>執行後的下一個 PC（Next PC）</span>
                <input
                  type="number"
                  disabled={submitted}
                  placeholder="例如：1004 或 1016"
                  value={ansNextPc}
                  onChange={(e) => setAnsNextPc(e.target.value)}
                />
              </label>
            </div>

            <div className="quiz-actions">
              {!submitted ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setSubmitted(true)}
                >
                  提交批改並顯示逐項因果解析
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => resetQuestion(qIdx)}
                >
                  <RotateCcw size={15} /> 重新作答本題
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Grading feedback & revealed datapath */}
        <div className="quiz-result-col">
          {submitted && evaluation ? (
            <>
              <div className={`detail-card ${evaluation.score === evaluation.totalItems ? 'card-ok' : 'card-error'}`}>
                <h3 className="detail-title">
                  批改結果：{evaluation.score} / {evaluation.totalItems} 項完全正確
                </h3>
                <p className="small mt-1">
                  以下針對每一項控制訊號與預測結果，詳述正確原因與錯誤設定造成的硬體影響：
                </p>

                <div className="feedback-section">
                  <h5>控制訊號逐項診斷</h5>
                  <ul className="feedback-list">
                    {evaluation.signalFeedback.map((item) => (
                      <li key={item.sig} className={item.ok ? 'fb-ok' : 'fb-err'}>
                        {item.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                        <div>
                          <strong className="mono">{item.sig}</strong>（你的答案：{item.actual}｜標準：{item.expected}）
                          <p>{item.explanation}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="feedback-section">
                  <h5>資料通道與數值預測診斷</h5>
                  <ul className="feedback-list">
                    <li className={evaluation.pathsOk ? 'fb-ok' : 'fb-err'}>
                      {evaluation.pathsOk ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      <div>
                        <strong>資料通道選擇</strong>
                        <p>
                          {evaluation.pathsOk
                            ? '完全正確！你已掌握本指令真正使用的硬體路徑。'
                            : `請對照下方高亮電路圖：${
                                evaluation.missingPaths.length > 0
                                  ? `漏選：${evaluation.missingPaths
                                      .map(
                                        (id) =>
                                          question.expectedPathOptions.find((o) => o.id === id)
                                            ?.label
                                      )
                                      .join('、')}。`
                                  : ''
                              }${
                                evaluation.extraPaths.length > 0
                                  ? `誤選本指令未使用的路徑：${evaluation.extraPaths
                                      .map(
                                        (id) =>
                                          question.expectedPathOptions.find((o) => o.id === id)
                                            ?.label
                                      )
                                      .join('、')}。`
                                  : ''
                              }`}
                        </p>
                      </div>
                    </li>

                    <li className={evaluation.aluOk ? 'fb-ok' : 'fb-err'}>
                      {evaluation.aluOk ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      <div>
                        <strong>ALU 結果</strong>（標準：{sim.aluResult}）
                        <p>
                          ALU Control = {sim.aluControlCode} ({sim.aluOperationName})，計算{' '}
                          {sim.aluInputA} 與 {sim.aluInputB} → 結果為 <strong>{sim.aluResult}</strong>（Zero = {sim.zero}）。
                        </p>
                      </div>
                    </li>

                    <li className={evaluation.stateOk ? 'fb-ok' : 'fb-err'}>
                      {evaluation.stateOk ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      <div>
                        <strong>暫存器／記憶體更新</strong>（標準：{expectedStateAnswer.desc}）
                        <p>
                          {question.instruction.kind === 'lw'
                            ? `切記：ALU 算出的是位址 ${sim.aluResult}，經由 MemRead=1 讀出 Memory[${sim.aluResult}] = ${sim.memReadValue}，再透過 MemtoReg=1 寫入 $t0。`
                            : question.instruction.kind === 'sw'
                            ? `sw 透過 MemWrite=1 將 Read data 2 (${sim.readData2}) 寫入 Memory[${sim.aluResult}]，且 RegWrite=0 不修改任何暫存器。`
                            : question.instruction.kind === 'add'
                            ? `RegDst=1 選 rd (${sim.writtenRegister?.name})、MemtoReg=0 選 ALU 結果 (${sim.aluResult})、RegWrite=1 完成寫回。`
                            : 'beq 的 RegWrite=0、MemWrite=0，僅決定下一個 PC，絕不修改暫存器或記憶體。'}
                        </p>
                      </div>
                    </li>

                    <li className={evaluation.pcOk ? 'fb-ok' : 'fb-err'}>
                      {evaluation.pcOk ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      <div>
                        <strong>Next PC</strong>（標準：{sim.nextPc}）
                        <p>
                          PC + 4 = {sim.pcPlus4}；Branch = {sim.signals.Branch}，Zero = {sim.zero} → PCSrc = Branch AND Zero = {sim.pcSrc}。
                          {sim.pcSrc === 1
                            ? `分支成立！Branch target = ${sim.pcPlus4} + (${sim.signExtendedImm} × 4) = ${sim.branchTarget}。`
                            : `未分支（或非分支指令），故 Next PC = PC + 4 = ${sim.pcPlus4}。`}
                        </p>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>

              <DatapathCanvas
                title={`解答電路圖：${question.instruction.assembly}`}
                exportFilename={`mips-quiz-${question.id}.svg`}
              >
                <FullDatapathSvg
                  caption={`解答檢視：${question.instruction.assembly}（Next PC = ${sim.nextPc}）`}
                  wireTones={sim.wireTones}
                  wireLabels={sim.wireLabels}
                  showValues={true}
                  activeComponents={sim.activeComponents}
                  muxSelections={{
                    RegDst: sim.signals.RegDst,
                    ALUSrc: sim.signals.ALUSrc,
                    MemtoReg: sim.signals.MemtoReg,
                    PCSrc: sim.pcSrc,
                  }}
                />
              </DatapathCanvas>
            </>
          ) : (
            <div className="detail-card quiz-placeholder">
              <h3 className="detail-title">完成左側填答後點擊「提交批改」</h3>
              <p className="mt-1">
                為了模擬真實期末考情境，作答前不提前揭露高亮路徑與控制訊號表。提交後系統將：
              </p>
              <ul className="bullet-list mt-1">
                <li>逐條比對 8 項主控制訊號（包含 X Don&apos;t Care 判定）。</li>
                <li>解釋每一項錯誤設定會對硬體造成的實際後果。</li>
                <li>揭露完整的數值流向與高亮 SVG 電路圖供訂正。</li>
              </ul>
              <div className="mt-2">
                <DatapathCanvas
                  title="空白參考架構圖（圖 4.17，無答案高亮）"
                  showLegend={false}
                >
                  <FullDatapathSvg
                    caption="圖 4.17 單週期資料通道空白參考圖（課本 p.289）"
                  />
                </DatapathCanvas>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
