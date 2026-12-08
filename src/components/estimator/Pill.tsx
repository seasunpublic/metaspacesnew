import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { IconType } from './EstimatorIcons';

interface PillProps {
  type: 'radio' | 'checkbox';
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  icon?: IconType;
  disabled?: boolean;
  badge?: string;
  /** Wider, taller pill used for headline choices (BHK, property type). */
  size?: 'md' | 'lg';
  title?: string;
  className?: string;
}

/**
 * Rounded outline "pill" choice (HomeLane-style quick picks) built on a real,
 * visually hidden radio/checkbox, so keyboard and screen readers work natively.
 */
export function Pill({ type, name, value, checked, onChange, children, icon: Icon, disabled, badge, size = 'md', title, className }: PillProps) {
  return (
    <label
      title={title}
      className={cn(
        'relative inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-full border text-center font-semibold transition-[background-color,border-color,color,box-shadow] duration-200',
        size === 'lg' ? 'h-12 px-6 text-[15px]' : 'h-11 px-4 text-[14px]',
        checked ? 'border-accent bg-accent text-white shadow-lift' : 'border-accent/45 bg-white text-accent-ink hover:border-accent hover:bg-accent-soft/40',
        disabled && 'cursor-not-allowed border-line text-muted/70 hover:border-line hover:bg-white',
        'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
        className,
      )}
    >
      <input type={type} name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} className="sr-only" />
      {Icon && <Icon aria-hidden className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />}
      <span>{children}</span>
      {checked && type === 'checkbox' && <Check aria-hidden className="h-4 w-4 shrink-0" strokeWidth={2.5} />}
      {badge && (
        <span className={cn('rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.06em]', checked ? 'bg-white/20 text-white' : 'bg-sand text-accent-ink')}>{badge}</span>
      )}
    </label>
  );
}
