'use client';
import { useEffect } from 'react';

export default function CalorieRing({ consumed = 0, goal = 2000, size = 180, strokeWidth = 14 }) {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const percentage = Math.min((consumed / goal) * 100, 100);
    const dashOffset = circumference - (percentage / 100) * circumference;
    const center = size / 2;

    return (
        <div style={{ position: 'relative', width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                {/* Background ring */}
                <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke="var(--surface-border)"
                    strokeWidth={strokeWidth}
                />
                {/* Progress ring */}
                <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke="var(--gold)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    transform={`rotate(-90 ${center} ${center})`}
                    style={{
                        transition: 'stroke-dashoffset 1s ease',
                        filter: 'drop-shadow(0 0 6px rgba(232, 197, 71, 0.3))',
                    }}
                />
            </svg>
            <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                <span style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '2rem',
                    fontWeight: 700,
                    color: 'var(--gold)',
                    lineHeight: 1,
                }}>
                    {consumed.toLocaleString()}
                </span>
                <span style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    marginTop: 4,
                }}>
                    / {goal.toLocaleString()} kcal
                </span>
            </div>
        </div>
    );
}
