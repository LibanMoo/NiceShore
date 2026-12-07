import type { TideDirection } from '../api/types';
import { DIRECTION_LABEL } from '../lib/tides';
import { TideArrowIcon } from './Icons';

const CHIP_BG: Record<TideDirection, string> = {
  rising: 'bg-foam',
  falling: 'bg-mist',
  slack: 'bg-sand',
};

type TideChipProps = {
  direction: TideDirection;
  /** `overlay`: white chip on top of a photo. `large`: the bigger chip on the details page. */
  variant?: 'default' | 'overlay' | 'large';
};

export function TideChip({ direction, variant = 'default' }: TideChipProps) {
  const size =
    variant === 'large'
      ? 'h-8 gap-1.5 px-3 text-sm leading-5'
      : 'h-7 gap-1 px-2.5 text-[13px] leading-4';
  const background = variant === 'overlay' ? 'bg-white/90' : CHIP_BG[direction];

  return (
    <span className={`inline-flex flex-none items-center rounded-full font-semibold text-ocean ${size} ${background}`}>
      <TideArrowIcon direction={direction} size={variant === 'large' ? 16 : 14} />
      {DIRECTION_LABEL[direction]}
    </span>
  );
}