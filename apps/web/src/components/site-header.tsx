import Link from 'next/link';
import { Logo } from './logo';
import { LevelChip } from './progress-panel';
import { PremiumNavPill, PremiumTag } from './premium-status';
import { AccountButton } from './account-button';

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-1 px-4 py-3 min-[360px]:gap-2">
        <Link
          href="/"
          className="flex min-h-12 shrink-0 items-center gap-2 font-display text-2xl font-bold"
          aria-label="Gleefy home"
        >
          <span className="wiggle inline-flex">
            <Logo size={46} />
          </span>
          <span className="hidden min-[460px]:inline">Gleefy</span>
          <PremiumTag />
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center font-bold min-[360px]:gap-1">
            <li>
              <Link
                href="/games"
                className="nav-link inline-flex min-h-12 items-center whitespace-nowrap rounded-full px-1.5 hover:bg-surface-muted min-[360px]:px-2.5 sm:px-4"
              >
                Games
              </Link>
            </li>
            <li>
              <Link
                href="/play"
                className="nav-link inline-flex min-h-12 items-center whitespace-nowrap rounded-full px-1.5 hover:bg-surface-muted min-[360px]:px-2.5 sm:px-4"
              >
                Play
              </Link>
            </li>

            <li className="hidden md:block">
              <Link
                href="/how-to-play"
                className="nav-link inline-flex min-h-12 items-center whitespace-nowrap rounded-full px-1.5 hover:bg-surface-muted min-[360px]:px-2.5 sm:px-4"
              >
                How to play
              </Link>
            </li>
            <li>
              <PremiumNavPill />
            </li>
            <li>
              <LevelChip />
            </li>
            <li>
              <AccountButton />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
