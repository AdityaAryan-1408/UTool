import React from 'react';
import { motion } from 'framer-motion';

export default function AudioVisualizer({ 
  isPlaying = true, 
  color = 'bg-pink-400',
  className = '' 
}) {
  // 4 staggered audio frequency equalizer bars
  const BARS = [
    { min: 3, max: 11, duration: 0.45, delay: 0 },
    { min: 5, max: 14, duration: 0.38, delay: 0.12 },
    { min: 2, max: 9, duration: 0.52, delay: 0.05 },
    { min: 4, max: 13, duration: 0.42, delay: 0.18 },
  ];

  return (
    <div className={`flex items-end gap-[2px] h-3.5 select-none ${className}`}>
      {BARS.map((bar, i) => (
        <motion.span
          key={i}
          className={`w-[2.5px] rounded-full ${color}`}
          animate={isPlaying ? {
            height: [bar.min, bar.max, bar.min],
          } : {
            height: 3,
          }}
          transition={isPlaying ? {
            duration: bar.duration,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
            delay: bar.delay,
          } : {
            duration: 0.25,
            ease: 'easeOut'
          }}
        />
      ))}
    </div>
  );
}

