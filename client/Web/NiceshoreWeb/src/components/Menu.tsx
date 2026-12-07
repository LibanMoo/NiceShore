import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronRightIcon } from './Icons';

/** White rounded card that holds a list of MenuRows, with a divider between rows. */
export function MenuCard({ children, as: Tag = 'div', label }: { children: ReactNode; as?: 'div' | 'nav'; label?: string }) {
  return (
    <Tag aria-label={label} className="flex flex-col divide-y divide-mist overflow-hidden rounded-3xl bg-white shadow-card">
      {children}
    </Tag>
  );
}

type MenuRowProps = {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  /** id on the title, so a switch in `trailing` can point at it with aria-labelledby. */
  titleId?: string;
  to?: string;
  onClick?: () => void;
  trailing?: ReactNode;
  /** 80px rows (Preferences) instead of 72px. */
  tall?: boolean;
};

export function MenuRow({ icon, title, subtitle, titleId, to, onClick, trailing, tall = false }: MenuRowProps) {
  const className = `flex w-full items-center gap-4 px-6 text-left ${tall ? 'min-h-20' : 'min-h-18'} ${
    to || onClick ? 'hover:bg-sand/60' : ''
  }`;

  const content = (
    <>
      <span className="flex size-10 flex-none items-center justify-center rounded-full bg-sand">{icon}</span>
      <span className="flex min-w-0 flex-auto flex-col">
        <span id={titleId} className="text-base leading-6 font-semibold text-ocean">
          {title}
        </span>
        {subtitle && <span className="text-sm leading-5 text-ink">{subtitle}</span>}
      </span>
      {trailing ?? ((to || onClick) && <ChevronRightIcon />)}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {content}
      </button>
    );
  }
  return <div className={className}>{content}</div>;
}