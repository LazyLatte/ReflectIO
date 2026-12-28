import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Board } from '../board/Board';
import { Goal } from '../board/GoalHint';
import { Dialog } from '../components/Dialog';
import { HelpIcon } from '../components/icons';
import { Page } from '../components/Page';
import { trace } from '../game/trace';
import { Mirror, sameCell, TutorialLevel } from '../game/types';
import { useMirrors } from '../game/useMirrors';
import { tutorials } from '../levels';
import NotFound from './NotFound';

const DIALOG_DELAY = 700;

/** The text in the level files that stands for the table of mixed colors. */
const MIXING_RULE = '#RULE#';

const MIXES = [
  { result: 'yellow', parts: ['red', 'green'] },
  { result: 'magenta', parts: ['red', 'blue'] },
  { result: 'cyan', parts: ['green', 'blue'] },
  { result: 'white', parts: ['red', 'green', 'blue'] },
];

const MixingTable = () => (
  <>
    <p>Light mixes like this:</p>
    <ul className="mixes">
      {MIXES.map(({ result, parts }) => (
        <li key={result}>
          {parts.map((part, i) => (
            <span key={part}>
              {i > 0 && '+'} <i className={`dot ${part}`} /> <span className="sr-only">{part}</span>
            </span>
          ))}
          = <i className={`dot ${result}`} /> {result}
        </li>
      ))}
    </ul>
  </>
);

/** The first step of the answer that is not done yet. */
const findGoal = ({ answer }: TutorialLevel, mirrors: Mirror[]): Goal | null => {
  for (const { idx, pos, deg } of answer) {
    const mirror = mirrors[idx];
    if (!sameCell(mirror.cell, pos)) return { mirror, action: 'move', cell: pos, deg };
    if (mirror.deg !== deg) return { mirror, action: 'rotate', cell: pos, deg };
  }
  return null;
};

const Tutorial = ({ level, number }: { level: TutorialLevel; number: number }) => {
  const { mirrors, move, rotate } = useMirrors(level);
  const result = useMemo(() => trace(level, mirrors), [level, mirrors]);
  const goal = useMemo(() => findGoal(level, mirrors), [level, mirrors]);

  const [textIndex, setTextIndex] = useState<number | null>(0);
  const [isDone, setIsDone] = useState(false);
  const text = textIndex === null ? null : level.text[textIndex];
  const isLastText = textIndex === level.text.length - 1;

  const isCleared = result.lit.every(Boolean);
  useEffect(() => {
    if (!isCleared) return;
    const timer = setTimeout(() => setIsDone(true), DIALOG_DELAY);
    return () => clearTimeout(timer);
  }, [isCleared]);

  const hasNext = number < tutorials.length;
  return (
    <Page title={level.title} back="/tutorial" className="play">
      <Board
        level={level}
        mirrors={mirrors}
        result={result}
        onMove={move}
        onRotate={rotate}
        goal={text === null ? goal : null}
      />
      <footer className="controls">
        <button className="button" onClick={() => setTextIndex(0)}>
          <HelpIcon /> Show instructions
        </button>
      </footer>
      <Dialog open={text !== null} label="Instructions" onClose={() => setTextIndex(null)}>
        <div className="instructions">{text === MIXING_RULE ? <MixingTable /> : <p>{text}</p>}</div>
        <div className="dialog-actions">
          <button className="button primary" onClick={() => setTextIndex(isLastText ? null : (textIndex ?? 0) + 1)}>
            {isLastText ? 'Try it' : 'Next'}
          </button>
        </div>
      </Dialog>
      <Dialog open={isDone} label="Tutorial complete" onClose={() => setIsDone(false)}>
        <div className="cleared-message">
          <h2>{hasNext ? 'Well done' : 'You are ready to play'}</h2>
          <div className="dialog-actions">
            <Link className="button" to="/tutorial">All tutorials</Link>
            <Link className="button primary" to={hasNext ? `/tutorial/${number + 1}` : '/select'} replace>
              {hasNext ? 'Next tutorial' : 'Start playing'}
            </Link>
          </div>
        </div>
      </Dialog>
    </Page>
  );
};

const PlayTutorial = () => {
  const number = Number(useParams().number);
  const level = tutorials[number - 1];
  return level ? <Tutorial key={number} level={level} number={number} /> : <NotFound />;
};

export default PlayTutorial;
