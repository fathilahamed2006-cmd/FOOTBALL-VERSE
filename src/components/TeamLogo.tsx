import { useState } from 'react';
import { Flag, Shield } from 'lucide-react';
import { TEAM_LOGOS } from '../data/teamLogos';
import type { ClubItem } from '../types';

interface TeamLogoProps {
  club: ClubItem;
  size?: 'sm' | 'md' | 'lg';
}

export function TeamLogo({ club, size = 'md' }: TeamLogoProps) {
  const [failed, setFailed] = useState(false);
  const logo = TEAM_LOGOS[club.slug];

  const boxClass =
    size === 'lg'
      ? 'w-12 h-12 md:w-14 md:h-14 p-1.5'
      : size === 'sm'
        ? 'w-8 h-8 p-1'
        : 'w-9 h-9 p-1';

  const isFlag = Boolean(club.isNational || logo?.isFlag);

  if (!logo || failed) {
    return (
      <span
        aria-label={logo?.alt || `${club.name} emblem`}
        className={`${boxClass} rounded bg-light-surface-container border border-light-outline-variant flex items-center justify-center text-light-primary shrink-0`}
      >
        {isFlag ? (
          <Flag className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Shield className="w-4 h-4" aria-hidden="true" />
        )}
      </span>
    );
  }

  return (
    <span
      className={`${boxClass} ${
        isFlag ? 'rounded-[4px] bg-light-surface-container-low border border-light-outline-variant/70' : 'rounded bg-light-surface-container-low/60'
      } flex items-center justify-center shrink-0 overflow-hidden`}
    >
      <img
        src={logo.src}
        alt={logo.alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain select-none"
      />
    </span>
  );
}
