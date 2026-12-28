import { MAX_STARS, Stars as Count } from '../levels/progress';
import { StarIcon } from './icons';

/** A row of stars, with the ones that were not earned left empty. */
export const Stars = ({ count }: { count: Count }) => (
  <span className="stars" role="img" aria-label={`${count} of ${MAX_STARS} stars`}>
    {Array.from({ length: MAX_STARS }, (_, i) => (
      <StarIcon key={i} empty={i >= count} />
    ))}
  </span>
);
