import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Compass,
  Cpu,
  Layers,
  Moon,
  Printer,
  Sliders,
  Sun,
} from 'lucide-react';
import { BeginnerHub } from './components/beginner/BeginnerHub';
import { ArchitectureView } from './components/modes/ArchitectureView';
import { ComponentExplorer } from './components/modes/ComponentExplorer';
import { ControlSignalLab } from './components/modes/ControlSignalLab';
import { ExamPractice } from './components/modes/ExamPractice';
import { InstructionGuide } from './components/modes/InstructionGuide';
import { PrintableHandout } from './components/modes/PrintableHandout';
import { AppMode, InstructionKind, TopLevelSection } from './types/mips';

const ADVANCED_TABS: { id: AppMode; label: string; icon: React.ReactNode }[] = [
  { id: 'guide', label: '完整指令逐步解析', icon: <BookOpen size={15} /> },
  { id: 'components', label: '元件認識 (13 項)', icon: <Cpu size={15} /> },
  { id: 'architecture', label: '完整架構與演進', icon: <Layers size={15} /> },
  { id: 'lab', label: '控制訊號實驗室', icon: <Sliders size={15} /> },
  { id: 'quiz', label: '期末考練習', icon: <ClipboardCheck size={15} /> },
];

const INSTRUCTIONS: { id: InstructionKind; label: string; asm: string }[] = [
  { id: 'add', label: 'add', asm: 'add $s2, $s1, $s0' },
  { id: 'lw', label: 'lw', asm: 'lw $t0, 8($s1)' },
  { id: 'sw', label: 'sw', asm: 'sw $t0, 8($s1)' },
  { id: 'beq', label: 'beq', asm: 'beq $s1, $s2, 3' },
];

export const App: React.FC = () => {
  // Default Entry: Zero-Beginner Guided Learning Mode (V2.0 Section 5)
  const [section, setSection] = useState<TopLevelSection>('beginner');
  const [advancedMode, setAdvancedMode] = useState<AppMode>('lab');
  const [instructionKind, setInstructionKind] = useState<InstructionKind>('add');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const showAdvancedInstBar =
    section === 'advanced' && (advancedMode === 'guide' || advancedMode === 'lab');

  return (
    <div className="app-root">
      {/* Clean Minimal Top Navigation Bar */}
      <header className="top-bar no-print">
        <div className="top-bar-brand">
          <div className="brand-mark">
            <Cpu size={19} />
          </div>
          <div>
            <h1 className="brand-title">MIPS Datapath Explorer</h1>
            <span className="brand-sub">計算機組織 Ch.4（p.266–297）單週期 CPU 資料通道教學</span>
          </div>
        </div>

        <nav className="mode-nav" aria-label="主要學習入口">
          <button
            type="button"
            className={`nav-tab ${section === 'beginner' ? 'is-active' : ''}`}
            onClick={() => setSection('beginner')}
          >
            <Compass size={16} />
            <span>零基礎學習</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${section === 'advanced' ? 'is-active' : ''}`}
            onClick={() => setSection('advanced')}
          >
            <Layers size={16} />
            <span>完整電路解析</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${section === 'print' ? 'is-active' : ''}`}
            onClick={() => setSection('print')}
          >
            <Printer size={16} />
            <span>期末考列印講義</span>
          </button>
        </nav>

        <div className="top-bar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            title={theme === 'light' ? '切換深色模式' : '切換淺色模式'}
            aria-label="切換淺色或深色主題"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            <span className="btn-label-sm">{theme === 'light' ? '深色' : '淺色'}</span>
          </button>
        </div>
      </header>

      {/* Secondary Sub-nav ONLY inside 完整電路解析 */}
      {section === 'advanced' && (
        <div className="adv-subnav no-print">
          <div className="adv-tabs">
            {ADVANCED_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`adv-tab ${advancedMode === t.id ? 'is-active' : ''}`}
                onClick={() => setAdvancedMode(t.id)}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {showAdvancedInstBar && (
            <div className="inst-tabs">
              {INSTRUCTIONS.map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  className={`inst-tab ${instructionKind === inst.id ? 'is-active' : ''}`}
                  onClick={() => setInstructionKind(inst.id)}
                >
                  <strong className="mono">{inst.label}</strong>
                  <span className="mono inst-tab-asm">{inst.asm}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Active Content */}
      <main className={`main-content ${section === 'beginner' ? 'main-beginner' : ''}`}>
        {section === 'beginner' && (
          <BeginnerHub
            onSwitchToAdvanced={() => {
              setSection('advanced');
              setAdvancedMode('lab');
            }}
          />
        )}

        {section === 'advanced' && (
          <>
            {advancedMode === 'guide' && (
              <InstructionGuide instructionKind={instructionKind} />
            )}
            {advancedMode === 'components' && <ComponentExplorer />}
            {advancedMode === 'architecture' && <ArchitectureView />}
            {advancedMode === 'lab' && (
              <ControlSignalLab instructionKind={instructionKind} />
            )}
            {advancedMode === 'quiz' && <ExamPractice />}
          </>
        )}

        {section === 'print' && <PrintableHandout />}
      </main>
    </div>
  );
};

export default App;
