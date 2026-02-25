'use client';

const macroColors = {
    protein: '#4ade80',
    carbs: '#60a5fa',
    fat: '#fbbf24',
};

export default function MacroBars({ protein = 0, carbs = 0, fat = 0, goals = { protein: 150, carbs: 250, fat: 65 } }) {
    const macros = [
        { label: 'Protein', key: 'protein', value: protein, goal: goals.protein, unit: 'g' },
        { label: 'Carbs', key: 'carbs', value: carbs, goal: goals.carbs, unit: 'g' },
        { label: 'Fat', key: 'fat', value: fat, goal: goals.fat, unit: 'g' },
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {macros.map(({ label, key, value, goal, unit }) => {
                const pct = Math.min((value / goal) * 100, 100);
                return (
                    <div key={key}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: 6,
                            fontSize: '0.85rem',
                        }}>
                            <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                            <span style={{ color: macroColors[key], fontWeight: 600 }}>
                                {value}{unit} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>/ {goal}{unit}</span>
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-bar-fill"
                                style={{
                                    width: `${pct}%`,
                                    background: `linear-gradient(90deg, ${macroColors[key]}, ${macroColors[key]}88)`,
                                }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
