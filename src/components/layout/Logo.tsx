import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { asset } from '../../utils/paths';

/** Vector logo (wordmark from the official Metaspaces logo PDF + "interiors" in Nunito), sharp at any size. */
const LOGO_W = 753;
const LOGO_H = 202;

export function Logo({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  return (
    <Link to="/" aria-label="Metaspaces — home" className={cn('inline-flex shrink-0 items-center', className)}>
      <img
        src={asset(tone === 'light' ? '/images/logo-light.svg' : '/images/logo.svg')}
        width={LOGO_W}
        height={LOGO_H}
        alt="Metaspaces interiors"
        className="h-9 w-auto min-[400px]:h-11 md:h-[3.25rem]"
        decoding="async"
      />
    </Link>
  );
}
