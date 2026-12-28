import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export type Accent = 'red' | 'green' | 'blue' | 'white';

/** A wide bar that runs off the right side of the page. */
export const MenuLink = ({ to, accent, children }: { to: string; accent: Accent; children: ReactNode }) => (
  <Link className="menu-link" data-accent={accent} to={to}>
    {children}
  </Link>
);
