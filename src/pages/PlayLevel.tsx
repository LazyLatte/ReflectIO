import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Board } from '../board/Board';
import { AssistDialog } from '../components/AssistDialog';
import { Dialog } from '../components/Dialog';
import { ResetIcon } from '../components/icons';
import { Page } from '../components/Page';
import { Stars } from '../components/Stars';
import { trace } from '../game/trace';
import { useMirrors } from '../game/useMirrors';
import { DIFFICULTIES, Difficulty, isDifficulty, levels } from '../levels';
import { ACCENTS } from '../levels/accents';
import { MAX_STARS, saveCleared, starsFor } from '../levels/progress';
import NotFound from './NotFound';

/** Time to see the lit board before the dialog covers it. */
const DIALOG_DELAY = 700;

const nextLevelPath = (difficulty: Difficulty, number: number) => {
  if (number < levels[difficulty].length) return `/play/${difficulty}/${number + 1}`;
  const harder = DIFFICULTIES[DIFFICULTIES.indexOf(difficulty) + 1];
  return harder ? `/play/${harder}/1` : null;
};

const Game = ({ difficulty, number }: { difficulty: Difficulty; number: number }) => {
  const level = levels[difficulty][number - 1];
  const { mirrors, move, rotate, unlock, reset } = useMirrors(level);
  const result = useMemo(() => trace(level, mirrors), [level, mirrors]);
  /** The assisted slot that the player is choosing a mirror for. */
  const [openSlot, setOpenSlot] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const unlocked = mirrors.filter(({ assistSlot }) => assistSlot !== undefined).length;
  const stars = starsFor(unlocked);
  const isCleared = result.lit.every(Boolean);
  useEffect(() => {
    if (!isCleared) return;
    saveCleared(difficulty, number, stars);
    const timer = setTimeout(() => setIsDialogOpen(true), DIALOG_DELAY);
    return () => clearTimeout(timer);
  }, [isCleared, difficulty, number, stars]);

  const next = nextLevelPath(difficulty, number);
  const restart = () => {
    reset();
    setIsDialogOpen(false);
  };

  return (
    <Page title={`${difficulty} ${number}`} back={`/select/${difficulty}`} className="play">
      <Board
        level={level}
        mirrors={mirrors}
        result={result}
        onMove={move}
        onRotate={rotate}
        onUnlock={isCleared ? null : setOpenSlot}
      />
      <footer className="controls">
        <button className="button" onClick={reset}>
          <ResetIcon /> Reset
        </button>
        <p className="hint mouse-only">Drag a mirror to place it. Click to turn it, right-click to turn it back.</p>
        <p className="hint touch-only">Drag a mirror to place it. Tap to turn it.</p>
      </footer>
      <AssistDialog
        open={openSlot !== null}
        starsAfter={starsFor(unlocked + 1)}
        onPick={kind => {
          if (openSlot !== null) unlock(kind, openSlot);
          setOpenSlot(null);
        }}
        onClose={() => setOpenSlot(null)}
      />
      <Dialog open={isDialogOpen} label="Level cleared" onClose={() => setIsDialogOpen(false)}>
        <div className="cleared-message" data-accent={ACCENTS[difficulty]}>
          <Stars count={stars} />
          <h2>Level cleared</h2>
          {stars < MAX_STARS && <p>Clear it without assisted mirrors to get {MAX_STARS} stars.</p>}
          {!next && <p>That was the last one. Well done!</p>}
          <div className="dialog-actions">
            <button className="button" onClick={restart}>Play again</button>
            <Link className={next ? 'button' : 'button primary'} to={`/select/${difficulty}`}>Levels</Link>
            {next && <Link className="button primary" to={next} replace>Next level</Link>}
          </div>
        </div>
      </Dialog>
    </Page>
  );
};

const PlayLevel = () => {
  const { difficulty, number } = useParams();
  if (!isDifficulty(difficulty) || !levels[difficulty][Number(number) - 1]) return <NotFound />;
  return <Game key={`${difficulty}-${number}`} difficulty={difficulty} number={Number(number)} />;
};

export default PlayLevel;
