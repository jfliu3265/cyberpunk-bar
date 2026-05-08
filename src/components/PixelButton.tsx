import { useState } from 'react';
import styles from './PixelButton.module.css';

interface Props {
  children: React.ReactNode;
  onClick?: () => void;
  color?: string;
  to?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export default function PixelButton({ children, onClick, color = '#00f0ff', disabled, ariaLabel }: Props) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      className={styles.btn}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        color: hovered ? '#000' : color,
        borderColor: color,
        backgroundColor: hovered ? color : 'transparent',
        textShadow: hovered ? 'none' : `0 0 8px ${color}`,
        boxShadow: hovered ? `0 0 20px ${color}88` : `0 0 10px ${color}44`,
      }}
    >
      {children}
    </button>
  );
}
