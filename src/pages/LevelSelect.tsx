import { useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { StarIcon } from '../components/icons';
import { Page } from '../components/Page';
import { DIFFICULTIES, isDifficulty, levels } from '../levels';
import { ACCENTS } from '../levels/accents';
import { loadProgress } from '../levels/progress';
import NotFound from './NotFound';

const LevelSelect = () => {
  const { difficulty } = useParams();
  const [progress] = useState(loadProgress);
  if (!isDifficulty(difficulty)) return <NotFound />;

  const cleared = progress[difficulty];
  return (
    <Page title="Levels" back="/" className="level-select">
      <nav className="tabs">
        {DIFFICULTIES.map(name => (
          <NavLink key={name} to={`/select/${name}`} data-accent={ACCENTS[name]} replace>
            {name}
            <small>
              {progress[name].length}/{levels[name].length}
            </small>
          </NavLink>
        ))}
      </nav>
      <ol className="level-grid" data-accent={ACCENTS[difficulty]} key={difficulty}>
        {levels[difficulty].map((_, i) => {
          const isCleared = cleared.includes(i + 1);
          return (
            <li key={i}>
              <Link
                className={isCleared ? 'level cleared' : 'level'}
                to={`/play/${difficulty}/${i + 1}`}
                aria-label={`Level ${i + 1}${isCleared ? ', cleared' : ''}`}
              >
                {i + 1}
                <StarIcon />
              </Link>
            </li>
          );
        })}
      </ol>
    </Page>
  );
};

export default LevelSelect;
