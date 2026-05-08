import { useState } from 'react';
import styles from './PixelCard.module.css';

interface Props {
  children: React.ReactNode;
  color?: string;
  glowOnHover?: boolean;
  className?: string;
  onClick?: () => void;
  role?: string;
  ariaLabel?: string;
}

export default function PixelCard({ children, color = '#00f0ff', glowOnHover = true, className = '', onClick, role, ariaLabel }: Props) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`${styles.card} ${className}`}
      onClick={onClick}
      role={role ?? (onClick ? 'button' : undefined)}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onKeyDown={(e) => { if (onClick && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onClick(); } }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderColor: color,
        boxShadow: glowOnHover && hovered ? `0 0 20px ${color}66, inset 0 0 20px ${color}11` : `0 0 5px ${color}22`,
      }}
    >
      {children}
    </div>
  );
}
