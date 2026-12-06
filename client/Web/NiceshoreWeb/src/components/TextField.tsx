import type { InputHTMLAttributes, ReactNode } from 'react';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  icon: ReactNode;
  /** Shown at the right of the label row, e.g. "Forgot password?". */
  labelAction?: ReactNode;
  /** A 44px button inside the field on the right, e.g. show/hide password. */
  trailing?: ReactNode;
};

export function TextField({ id, label, icon, labelAction, trailing, ...input }: TextFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-xs leading-4 font-bold tracking-[0.05em] uppercase">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute top-4 left-4 flex">{icon}</span>
        <input
          id={id}
          {...input}
          className={`h-13 w-full rounded-xl border border-outline bg-sand pl-12 text-base text-deep placeholder:text-placeholder focus:border-surf focus:shadow-focus focus:outline-none ${
            trailing ? 'pr-13' : 'pr-4'
          }`}
        />
        {trailing && <div className="absolute top-1 right-1">{trailing}</div>}
      </div>
    </div>
  );
}