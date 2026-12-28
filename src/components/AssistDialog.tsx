import { Layer, Stage } from 'react-konva';
import { SPRITE_SIZE } from '../board/layout';
import { MirrorSprite } from '../board/sprites';
import { BLUE, GREEN, MirrorKind, RED } from '../game/types';
import { Stars } from '../levels/progress';
import { Dialog } from './Dialog';

const WHITE = RED | GREEN | BLUE;
const PREVIEW_SIZE = 88;

const CHOICES: { kind: MirrorKind; name: string; text: string }[] = [
  { kind: 'reflector', name: 'Reflector', text: 'Bounces light' },
  { kind: 'lens', name: 'Lens', text: 'Bounces light and lets it through' },
];

interface AssistDialogProps {
  open: boolean;
  /** What a clear is worth after one more mirror is added. */
  starsAfter: Stars;
  onPick: (kind: MirrorKind) => void;
  onClose: () => void;
}

/** Asks which assisted mirror to add, and says what it costs. */
export const AssistDialog = ({ open, starsAfter, onPick, onClose }: AssistDialogProps) => (
  <Dialog open={open} label="Add an assisted mirror" onClose={onClose}>
    <h2>Add a mirror</h2>
    <p className="assist-cost">
      A clear will be worth {starsAfter} {starsAfter === 1 ? 'star' : 'stars'}. Reset the level to undo this.
    </p>
    <div className="assist-choices">
      {CHOICES.map(({ kind, name, text }) => (
        <button key={kind} className="assist-choice" onClick={() => onPick(kind)}>
          <Stage
            width={PREVIEW_SIZE}
            height={PREVIEW_SIZE}
            offset={{ x: -SPRITE_SIZE / 2, y: -SPRITE_SIZE / 2 }}
            scale={{ x: PREVIEW_SIZE / SPRITE_SIZE, y: PREVIEW_SIZE / SPRITE_SIZE }}
            listening={false}
          >
            <Layer>
              <MirrorSprite kind={kind} color={WHITE} />
            </Layer>
          </Stage>
          <strong>{name}</strong>
          <span>{text}</span>
        </button>
      ))}
    </div>
    <div className="dialog-actions">
      <button className="button" onClick={onClose}>Cancel</button>
    </div>
  </Dialog>
);
