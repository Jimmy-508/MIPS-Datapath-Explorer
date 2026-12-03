import React from 'react';
import {
  ALU_4BIT_CODE_TABLE,
  FIG_4_12_TABLE,
  FIG_4_13_TABLE,
  FIG_4_14_AND_4_23_FORMATS,
  FIG_4_16_TABLE,
  FIG_4_18_TABLE,
  FIG_4_22_TABLE,
} from '../../data/textbookTables';
import { InstructionKind } from '../../types/mips';

export const Alu4BitCodeTable: React.FC = () => (
  <div className="tb-table-card">
    <div className="tb-table-head">
      <h4>4 位元 ALU 控制線定義</h4>
      <span className="tb-ref">{ALU_4BIT_CODE_TABLE.ref}</span>
    </div>
    <table className="tb-table">
      <thead>
        <tr>
          <th>ALU 控制線 (4-bit)</th>
          <th>英文功能</th>
          <th>說明</th>
        </tr>
      </thead>
      <tbody>
        {ALU_4BIT_CODE_TABLE.rows.map((r) => (
          <tr key={r.code}>
            <td className="mono bold">{r.code}</td>
            <td className="mono">{r.fn}</td>
            <td>{r.zh}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Fig412Table: React.FC = () => (
  <div className="tb-table-card">
    <div className="tb-table-head">
      <h4>{FIG_4_12_TABLE.figure}：{FIG_4_12_TABLE.title}</h4>
      <span className="tb-ref">課本 {FIG_4_12_TABLE.page}</span>
    </div>
    <table className="tb-table">
      <thead>
        <tr>
          <th>指令運作碼</th>
          <th>ALUOp</th>
          <th>指令運作</th>
          <th>功能欄位 (funct)</th>
          <th>需要的 ALU 動作</th>
          <th>ALU 控制輸入 (4-bit)</th>
        </tr>
      </thead>
      <tbody>
        {FIG_4_12_TABLE.rows.map((r, i) => (
          <tr key={i}>
            <td className="bold">{r.opcode}</td>
            <td className="mono center">{r.aluOp}</td>
            <td>{r.op}</td>
            <td className="mono center">{r.funct}</td>
            <td className="center">{r.action}</td>
            <td className="mono bold center">{r.aluCtrl}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Fig413Table: React.FC = () => (
  <div className="tb-table-card">
    <div className="tb-table-head">
      <h4>{FIG_4_13_TABLE.figure}：{FIG_4_13_TABLE.title}</h4>
      <span className="tb-ref">課本 {FIG_4_13_TABLE.page}</span>
    </div>
    <table className="tb-table compact">
      <thead>
        <tr>
          <th colSpan={2}>ALUOp</th>
          <th colSpan={6}>功能欄位 (funct)</th>
          <th rowSpan={2}>運作 (ALU 控制訊號)</th>
        </tr>
        <tr>
          <th>ALUOp1</th>
          <th>ALUOp0</th>
          <th>F5</th>
          <th>F4</th>
          <th>F3</th>
          <th>F2</th>
          <th>F1</th>
          <th>F0</th>
        </tr>
      </thead>
      <tbody>
        {FIG_4_13_TABLE.rows.map((r, i) => (
          <tr key={i} className="mono center">
            <td>{r.op1}</td>
            <td>{r.op0}</td>
            <td>{r.f5}</td>
            <td>{r.f4}</td>
            <td>{r.f3}</td>
            <td>{r.f2}</td>
            <td>{r.f1}</td>
            <td>{r.f0}</td>
            <td className="bold">{r.out}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Fig414FormatsTable: React.FC = () => (
  <div className="tb-table-card">
    <div className="tb-table-head">
      <h4>{FIG_4_14_AND_4_23_FORMATS.figure}：{FIG_4_14_AND_4_23_FORMATS.title}</h4>
      <span className="tb-ref">課本 {FIG_4_14_AND_4_23_FORMATS.page}</span>
    </div>
    <div className="format-list">
      {FIG_4_14_AND_4_23_FORMATS.formats.map((fmt) => (
        <div key={fmt.label} className="format-block">
          <div className="format-block-title">
            <span>{fmt.label}</span>
            <span className="tb-ref">{fmt.ref}</span>
          </div>
          <div className="format-bar">
            {fmt.fields.map((f) => (
              <div key={f.bits} className="format-cell" style={{ flexGrow: f.width }}>
                <div className="format-cell-name mono">{f.name}</div>
                <div className="format-cell-bits mono">{f.bits} ({f.width}b)</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const Fig416Table: React.FC = () => (
  <div className="tb-table-card">
    <div className="tb-table-head">
      <h4>{FIG_4_16_TABLE.figure}：{FIG_4_16_TABLE.title}</h4>
      <span className="tb-ref">課本 {FIG_4_16_TABLE.page}</span>
    </div>
    <table className="tb-table">
      <thead>
        <tr>
          <th style={{ width: '14%' }}>訊號名稱</th>
          <th style={{ width: '43%' }}>未被設定時的效果 (0)</th>
          <th style={{ width: '43%' }}>被設定時的效果 (1)</th>
        </tr>
      </thead>
      <tbody>
        {FIG_4_16_TABLE.rows.map((r) => (
          <tr key={r.signal}>
            <td className="mono bold">{r.signal}</td>
            <td>{r.deasserted}</td>
            <td>{r.asserted}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Fig418Table: React.FC<{ highlightKind?: InstructionKind }> = ({ highlightKind }) => {
  const mapRowKind: InstructionKind[] = ['add', 'lw', 'sw', 'beq'];
  return (
    <div className="tb-table-card">
      <div className="tb-table-head">
        <h4>{FIG_4_18_TABLE.figure}：{FIG_4_18_TABLE.title}</h4>
        <span className="tb-ref">課本 {FIG_4_18_TABLE.page}</span>
      </div>
      <table className="tb-table compact">
        <thead>
          <tr>
            <th>指令</th>
            <th>RegDst</th>
            <th>ALUSrc</th>
            <th>MemtoReg</th>
            <th>RegWrite</th>
            <th>MemRead</th>
            <th>MemWrite</th>
            <th>Branch</th>
            <th>ALUOp1</th>
            <th>ALUOp0</th>
          </tr>
        </thead>
        <tbody>
          {FIG_4_18_TABLE.rows.map((r, i) => (
            <tr
              key={r.inst}
              className={highlightKind === mapRowKind[i] ? 'row-highlight' : undefined}
            >
              <td className="bold">{r.inst}</td>
              <td className="mono center">{r.RegDst}</td>
              <td className="mono center">{r.ALUSrc}</td>
              <td className="mono center">{r.MemtoReg}</td>
              <td className="mono center">{r.RegWrite}</td>
              <td className="mono center">{r.MemRead}</td>
              <td className="mono center">{r.MemWrite}</td>
              <td className="mono center">{r.Branch}</td>
              <td className="mono center">{r.ALUOp1}</td>
              <td className="mono center">{r.ALUOp0}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="tb-footnote">
        註：X 代表 Don&apos;t Care（無所謂項）——在 RegWrite = 0 的前提下，設 0 或 1 皆不影響該指令執行結果，並非第三種實體電壓狀態。
      </p>
    </div>
  );
};

export const Fig422Table: React.FC = () => (
  <div className="tb-table-card">
    <div className="tb-table-head">
      <h4>{FIG_4_22_TABLE.figure}：{FIG_4_22_TABLE.title}</h4>
      <span className="tb-ref">課本 {FIG_4_22_TABLE.page}</span>
    </div>
    <table className="tb-table compact">
      <thead>
        <tr>
          <th>輸入或輸出</th>
          <th>訊號名稱</th>
          <th>R 格式 (000000)</th>
          <th>lw (100011)</th>
          <th>sw (101011)</th>
          <th>beq (000100)</th>
        </tr>
      </thead>
      <tbody>
        {FIG_4_22_TABLE.inputs.map((row, idx) => (
          <tr key={row.name}>
            {idx === 0 && (
              <td rowSpan={FIG_4_22_TABLE.inputs.length} className="bold center group-cell">
                輸入<br />(Op[5:0])
              </td>
            )}
            <td className="mono bold">{row.name}</td>
            <td className="mono center">{row.r}</td>
            <td className="mono center">{row.lw}</td>
            <td className="mono center">{row.sw}</td>
            <td className="mono center">{row.beq}</td>
          </tr>
        ))}
        {FIG_4_22_TABLE.outputs.map((row, idx) => (
          <tr key={row.name}>
            {idx === 0 && (
              <td rowSpan={FIG_4_22_TABLE.outputs.length} className="bold center group-cell">
                輸出<br />(控制訊號)
              </td>
            )}
            <td className="mono bold">{row.name}</td>
            <td className="mono center">{row.r}</td>
            <td className="mono center">{row.lw}</td>
            <td className="mono center">{row.sw}</td>
            <td className="mono center">{row.beq}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
