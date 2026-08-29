import React from 'react';

export default function ScoreCircle({ score, color, size = 140, strokeWidth = 10, grade, gradeHi }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          {/* Background Ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E5E7EB"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Animated Value Ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold tracking-tight" style={{ color }}>
            {score}
          </span>
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            / 100
          </span>
        </div>
      </div>

      {grade && (
        <div className="mt-3 flex flex-col items-center">
          <span
            className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-sm"
            style={{ backgroundColor: color }}
          >
            {grade}
          </span>
          {gradeHi && (
            <span className="text-xs font-medium text-gray-500 mt-1">
              {gradeHi}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
