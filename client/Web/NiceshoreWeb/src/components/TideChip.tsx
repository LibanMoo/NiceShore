import type { TideDirection } from '../api/types';
import { DIRECTION_LABEL } from '../lib/tides';
import { TideArrowIcon } from './Icons';

const CHIP_BG: Record<TideDirection, string> = {
  rising: 'bg-foam',
  falling: 'bg-mist',
  slack: 'bg-sand',
};

export function TideChip({ direction }: { direction: TideDirection }) {
  return (
    <span className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[13px] leading-4 font-semibold text-ocean ${CHIP_BG[direction]}`}>
      <TideArrowIcon direction={direction} />
      {DIRECTION_LABEL[direction]}
    </span>
  );
}