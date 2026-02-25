'use client';

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function StreakTracker({ streak = 0, activeDays = [] }) {
    // If activeDays not provided, assume streak is consecutive from the start
    const defaultActive = dayLabels.slice(0, streak);
    const active = activeDays.length > 0 ? activeDays : defaultActive;

    return (
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {dayLabels.map((day) => {
                const isActive = active.includes(day);
                return (
                    <div key={day} style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                    }}>
                        <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: isActive ? 'var(--gold)' : 'var(--surface)',
                            border: `2px solid ${isActive ? 'var(--gold)' : 'var(--surface-border)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: isActive ? 'var(--bg)' : 'var(--text-muted)',
                            transition: 'all 0.3s ease',
                            boxShadow: isActive ? '0 0 12px rgba(232, 197, 71, 0.3)' : 'none',
                        }}>
                            {isActive ? '✓' : ''}
                        </div>
                        <span style={{
                            fontSize: '0.7rem',
                            color: isActive ? 'var(--gold)' : 'var(--text-muted)',
                            fontWeight: 500,
                        }}>
                            {day}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}
