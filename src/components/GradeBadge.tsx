import React from 'react';

export type GradeTier = 'S+' | 'S' | 'A+' | 'A';

interface GradeBadgeProps {
  grade: GradeTier;
  label?: string;
  size?: 'sm' | 'md';
}

export const GradeBadge: React.FC<GradeBadgeProps> = ({
  grade,
  label,
  size = 'sm',
}) => {
  const tierClass = grade.replace('+', '-plus').toLowerCase();

  return (
    <div className={`grade-pill grade-${tierClass} grade-${size}`}>
      <span className="grade-core">{grade}</span>
      {label && <span className="grade-label">{label}</span>}
    </div>
  );
};
