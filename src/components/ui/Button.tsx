import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../utils/cn';

type Variant = 'primary' | 'dark' | 'outline' | 'ghost' | 'light';
type Size = 'md' | 'lg' | 'sm';

const base =
  'group/btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[3px] font-sans font-semibold tracking-[0.01em] transition-[background-color,color,border-color,transform,box-shadow] duration-300 ease-studio active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60';

const variants: Record<Variant, string> = {
  primary: 'bg-gold text-umber hover:bg-gold-ink shadow-lift hover:shadow-soft',
  dark: 'bg-ink text-canvas hover:bg-umber',
  outline: 'border border-ink/80 text-ink hover:bg-ink hover:text-canvas',
  ghost: 'text-ink hover:text-accent-ink px-0',
  light: 'border border-canvas/40 text-canvas hover:bg-canvas hover:text-ink',
};

const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-[13px]',
  md: 'h-12 px-6 text-[14px]',
  lg: 'h-14 px-7 text-[15px]',
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
}

const Arrow = () => (
  <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform duration-300 ease-studio group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
);

export function ButtonLink({ to, variant = 'primary', size = 'md', arrow, children, className, ...rest }: CommonProps & { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const cls = cn(base, variants[variant], variant !== 'ghost' && sizes[size], className);
  const external = /^(https?:|tel:|mailto:)/.test(to);
  if (external) {
    const isWeb = to.startsWith('http');
    return (
      <a href={to} className={cls} {...(isWeb ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {children}
        {arrow && <Arrow />}
      </a>
    );
  }
  return (
    <Link to={to} className={cls} {...rest}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}

export const Button = forwardRef<HTMLButtonElement, CommonProps & ButtonHTMLAttributes<HTMLButtonElement>>(function Button(
  { variant = 'primary', size = 'md', arrow, children, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={cn(base, variants[variant], variant !== 'ghost' && sizes[size], className)} {...rest}>
      {children}
      {arrow && <Arrow />}
    </button>
  );
});
