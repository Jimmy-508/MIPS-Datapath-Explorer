import React, { useState } from 'react';
import { InstructionKind } from '../../types/mips';
import { ScrollableNav } from '../common/ScrollableNav';
import { BeginnerInstructionCourse } from './BeginnerInstructionCourse';
import { PrerequisiteCourse } from './PrerequisiteCourse';

interface BeginnerHubProps {
  onSwitchToAdvanced: () => void;
}

type BeginnerTrack = 'prereq' | InstructionKind;

const TRACKS: { id: BeginnerTrack; label: string; sub: string }[] = [
  { id: 'prereq', label: '先備知識（7 課）', sub: '零基礎入門' },
  { id: 'add', label: 'add', sub: '加法與寫回' },
  { id: 'lw', label: 'lw', sub: '算位址與讀記憶體' },
  { id: 'sw', label: 'sw', sub: '寫記憶體與 X' },
  { id: 'beq', label: 'beq', sub: '減法比較與分支' },
];

export const BeginnerHub: React.FC<BeginnerHubProps> = ({
  onSwitchToAdvanced,
}) => {
  const [track, setTrack] = useState<BeginnerTrack>('prereq');

  return (
    <div className="beginner-hub">
      {/* Single-row horizontal scrollable course bar on mobile, centered on desktop */}
      <div className="track-bar">
        <ScrollableNav
          ariaLabel="零基礎學習路線"
          activeKey={track}
          className="track-bar-scroll"
          listClassName="track-bar-list"
          fadeSurface="surface"
        >
          {TRACKS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={track === t.id}
              className={`track-tab ${track === t.id ? 'is-active' : ''}`}
              onClick={() => setTrack(t.id)}
            >
              <strong className={t.id !== 'prereq' ? 'mono' : undefined}>{t.label}</strong>
              <span className="track-sub">{t.sub}</span>
            </button>
          ))}
        </ScrollableNav>
      </div>

      {track === 'prereq' ? (
        <PrerequisiteCourse onFinishToInstructions={() => setTrack('add')} />
      ) : (
        <BeginnerInstructionCourse
          instructionKind={track}
          onNextInstruction={(next) => setTrack(next)}
          onOpenAdvanced={onSwitchToAdvanced}
        />
      )}
    </div>
  );
};
