import React, { useRef, useState } from 'react';

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'cta' | 'glass';
  strength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  variant = 'cta',
  strength = 0.16,
  className = '',
  onClick,
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [pressed, setPressed] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (btnRef.current) {
      btnRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setPressed(true);
    setTimeout(() => setPressed(false), 260);
    onClick?.(e);
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className={`magnetic-btn ${variant === 'cta' ? 'liquid-cta' : 'glass-pill'} ${
        pressed ? 'is-pressed' : ''
      } ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={handleClick}
      {...rest}
    >
      <span className="magnetic-content">{children}</span>
    </button>
  );
};
