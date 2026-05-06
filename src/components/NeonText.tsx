import styles from './NeonText.module.css';

interface Props {
  children: React.ReactNode;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export default function NeonText({ children, color = '#00f0ff', size = 'md', className = '' }: Props) {
  const sizeMap = { sm: '18px', md: '26px', lg: '40px', xl: '60px' };

  return (
    <span
      className={`${styles.neon} ${className}`}
      style={{
        color,
        fontSize: sizeMap[size],
        textShadow: `0 0 7px ${color}, 0 0 10px ${color}, 0 0 21px ${color}, 0 0 42px ${color}`,
      }}
    >
      {children}
    </span>
  );
}
