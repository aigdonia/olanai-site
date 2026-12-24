import React from 'react';
import type { PlanKey } from '../../lib/gossPlans';
import { LINKS } from '../../lib/links';
import { DESKTOP } from '../../lib/useMediaQuery';

interface GossLinkProps {
  type: PlanKey;
  /** Preselects the project type; on phones it also opens the full-screen chat. */
  onStart: (type: PlanKey) => void;
  className?: string;
  children: React.ReactNode;
}

/** Link to Goss with a project type already picked. */
export const GossLink: React.FC<GossLinkProps> = ({ type, onStart, className, children }) => (
  <a
    href={LINKS.goss}
    className={className}
    onClick={(e) => {
      if (!window.matchMedia(DESKTOP).matches) e.preventDefault();
      onStart(type);
    }}
  >
    {children}
  </a>
);
