import { ReactNode, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BackIcon, MoonIcon, SunIcon } from './icons';
import { useTheme } from './theme';

interface PageProps {
  title?: string;
  /** Where the back button goes. The home page has none. */
  back?: string;
  className?: string;
  children: ReactNode;
}

export const Page = ({ title, back, className = '', children }: PageProps) => {
  const { theme, toggleTheme } = useTheme();
  useEffect(() => {
    document.title = title ? `${title} · ReflectRGB` : 'ReflectRGB';
  }, [title]);
  return (
    <div className="page">
      <header className="topbar">
        {back && (
          <Link className="icon-button" to={back} aria-label="Back">
            <BackIcon />
          </Link>
        )}
        {title && <h1>{title}</h1>}
        <button
          className="icon-button theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>
      <main className={className}>{children}</main>
    </div>
  );
};
