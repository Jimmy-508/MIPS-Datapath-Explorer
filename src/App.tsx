import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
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
import { ScrollableNav } from './components/common/ScrollableNav';
import { ArchitectureView } from './components/modes/ArchitectureView';
import { ComponentExplorer } from './components/modes/ComponentExplorer';
import { ControlSignalLab } from './components/modes/ControlSignalLab';
import { ExamPractice } from './components/modes/ExamPractice';
import { InstructionGuide } from './components/modes/InstructionGuide';
import { PrintableHandout } from './components/modes/PrintableHandout';
import { AppMode, InstructionKind, TopLevelSection } from './types/mips';

const HEADER_STORAGE_KEY = 'mips-header-collapsed';

function readInitialHeaderCollapsed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem(HEADER_STORAGE_KEY);
    if (saved === '1') return true;
    if (saved === '0') return false;
  } catch {
    // Ignore storage access restrictions
  }
  // Mobile portrait defaults to compact collapsed header; desktop defaults to expanded
  return window.innerWidth <= 768;
}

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
  const [section, setSection] = useState<TopLevelSection>('beginner');
  const [advancedMode, setAdvancedMode] = useState<AppMode>('lab');
  const [instructionKind, setInstructionKind] = useState<InstructionKind>('add');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [headerCollapsed, setHeaderCollapsed] = useState<boolean>(
    readInitialHeaderCollapsed
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleHeaderCollapsed = () => {
    setHeaderCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(HEADER_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const showAdvancedInstBar =
    section === 'advanced' && (advancedMode === 'guide' || advancedMode === 'lab');

  return (
    <div className="app-root">
      {/* Collapsible Top Navigation Header (V2.1) */}
      <header
        className={`top-bar no-print ${headerCollapsed ? 'is-collapsed' : 'is-expanded'}`}
      >
        <div className="top-bar-brand">
          <div className="brand-mark" aria-hidden="true">
            <Cpu size={headerCollapsed ? 17 : 19} />
          </div>
          {headerCollapsed ? (
            <span className="brand-short">MIPS</span>
          ) : (
            <div className="brand-text">
              <h1 className="brand-title">MIPS Datapath Explorer</h1>
              <span className="brand-sub">
                計算機組織 Ch.4（p.266–297）單週期 CPU 資料通道教學
              </span>
            </div>
          )}
        </div>

        <ScrollableNav
          ariaLabel="主要學習入口"
          activeKey={section}
          role="navigation"
          className="mode-nav-scroll"
          listClassName="mode-nav"
          fadeSurface="surface"
        >
          <button
            type="button"
            aria-current={section === 'beginner' ? 'page' : undefined}
            className={`nav-tab ${section === 'beginner' ? 'is-active' : ''}`}
            onClick={() => setSection('beginner')}
          >
            <Compass size={16} />
            <span>零基礎學習</span>
          </button>
          <button
            type="button"
            aria-current={section === 'advanced' ? 'page' : undefined}
            className={`nav-tab ${section === 'advanced' ? 'is-active' : ''}`}
            onClick={() => setSection('advanced')}
          >
            <Layers size={16} />
            <span>完整電路解析</span>
          </button>
          <button
            type="button"
            aria-current={section === 'print' ? 'page' : undefined}
            className={`nav-tab ${section === 'print' ? 'is-active' : ''}`}
            onClick={() => setSection('print')}
          >
            <Printer size={16} />
            <span>期末考列印講義</span>
          </button>
        </ScrollableNav>

        <div className="top-bar-actions">
          <button
            type="button"
            className="icon-btn touch-target"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            title={theme === 'light' ? '切換深色模式' : '切換淺色模式'}
            aria-label="切換淺色或深色主題"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            {!headerCollapsed && (
              <span className="btn-label-sm">{theme === 'light' ? '深色' : '淺色'}</span>
            )}
          </button>
          <button
            type="button"
            className="icon-btn touch-target header-collapse-btn"
            onClick={toggleHeaderCollapsed}
            aria-expanded={!headerCollapsed}
            aria-label={headerCollapsed ? '展開標題列' : '收合標題列'}
            title={headerCollapsed ? '展開完整標題列' : '收合為精簡工具列'}
          >
            {headerCollapsed ? <ChevronDown size={17} /> : <ChevronUp size={17} />}
          </button>
        </div>
      </header>

      {/* Secondary Sub-nav inside 完整電路解析 (Single-Row Horizontal Scrollable on Mobile) */}
      {section === 'advanced' && (
        <div className="adv-subnav no-print">
          <ScrollableNav
            ariaLabel="完整電路解析功能導覽"
            activeKey={advancedMode}
            className="adv-tabs-scroll"
            listClassName="adv-tabs"
            fadeSurface="subtle"
          >
            {ADVANCED_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={advancedMode === t.id}
                className={`adv-tab ${advancedMode === t.id ? 'is-active' : ''}`}
                onClick={() => setAdvancedMode(t.id)}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </ScrollableNav>

          {showAdvancedInstBar && (
            <ScrollableNav
              ariaLabel="核心指令切換"
              activeKey={instructionKind}
              className="inst-tabs-scroll"
              listClassName="inst-tabs"
              fadeSurface="subtle"
            >
              {INSTRUCTIONS.map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  role="tab"
                  aria-selected={instructionKind === inst.id}
                  className={`inst-tab ${instructionKind === inst.id ? 'is-active' : ''}`}
                  onClick={() => setInstructionKind(inst.id)}
                >
                  <strong className="mono">{inst.label}</strong>
                  <span className="mono inst-tab-asm">{inst.asm}</span>
                </button>
              ))}
            </ScrollableNav>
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
