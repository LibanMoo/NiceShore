type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** id of the visible text that names this switch. */
  labelledBy: string;
};

/** On/off switch from the design: Deep Ocean track when on, Outline grey when off. */
export function Toggle({ checked, onChange, labelledBy }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!checked)}
      className="relative h-11 w-13 flex-none">
      <span className={`absolute top-1.5 left-0 h-8 w-13 rounded-full transition-colors ${checked ? 'bg-ocean' : 'bg-outline'}`} />
      <span
        className={`absolute top-2.5 size-6 rounded-full bg-white shadow-[0_1px_3px_rgba(0,30,64,0.3)] transition-[left] ${
          checked ? 'left-6' : 'left-1'
        }`}
      />
    </button>
  );
}