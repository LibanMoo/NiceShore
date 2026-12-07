import { Link } from 'react-router';
import { ArrowLeftIcon } from './Icons';

export function Breadcrumb({ to, label, current }: { to: string; label: string; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm leading-5">
      <Link to={to} className="inline-flex min-h-11 items-center gap-1 font-semibold text-sea hover:text-ocean">
        <ArrowLeftIcon />
        {label}
      </Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page" className="font-semibold text-ocean">
        {current}
      </span>
    </nav>
  );
}