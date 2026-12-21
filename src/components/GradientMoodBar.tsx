import React from 'react';
import { Palette } from 'lucide-react';

export type WaterGrading = 'vellum' | 'sage' | 'slate' | 'clay';

interface GradientMoodBarProps {
  grading: WaterGrading;
  onChange: (next: WaterGrading) => void;
}

const PRESETS: { id: WaterGrading; label: string; swatch: string }[] = [
  { id: 'vellum', label: 'Warm Vellum', swatch: 'linear-gradient(135deg, #c49a6c, #8e7e6c)' },
  { id: 'sage', label: 'Archival Sage', swatch: 'linear-gradient(135deg, #8aa896, #5f6e58)' },
  { id: 'slate', label: 'Graphite Slate', swatch: 'linear-gradient(135deg, #869cb0, #545961)' },
  { id: 'clay', label: 'Pressed Clay', swatch: 'linear-gradient(135deg, #be867c, #9f8981)' },
];

export const GradientMoodBar: React.FC<GradientMoodBarProps> = ({
  grading,
  onChange,
}) => {
  return (
    <div className="grading-bar" role="group" aria-label="Color grading presets">
      <Palette size={13} className="grading-icon" />
      {PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onChange(preset.id)}
          className={`grading-swatch ${grading === preset.id ? 'active' : ''}`}
          style={{ background: preset.swatch }}
          title={preset.label}
          aria-label={`Apply ${preset.label} grading`}
        />
      ))}
    </div>
  );
};
