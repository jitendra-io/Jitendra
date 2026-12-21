import React from 'react';

const BUBBLES = [
  { left: '8%', size: 6, dur: 14, delay: 0 },
  { left: '21%', size: 10, dur: 19, delay: 3 },
  { left: '36%', size: 5, dur: 13, delay: 6 },
  { left: '52%', size: 8, dur: 17, delay: 1.5 },
  { left: '67%', size: 6, dur: 15, delay: 4.5 },
  { left: '79%', size: 11, dur: 21, delay: 2 },
  { left: '88%', size: 5, dur: 12, delay: 7 },
  { left: '94%', size: 7, dur: 16, delay: 5 },
];

export const DepthBubbles: React.FC = () => (
  <div className="depth-bubbles" aria-hidden="true">
    {BUBBLES.map((b, i) => (
      <span
        key={i}
        className="bio-bubble"
        style={{
          left: b.left,
          width: b.size,
          height: b.size,
          animationDuration: `${b.dur}s`,
          animationDelay: `${b.delay}s`,
        }}
      />
    ))}
  </div>
);