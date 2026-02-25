'use client';

const badgeClass = {
    Healthy: 'badge-healthy',
    Quick: 'badge-quick',
    Popular: 'badge-popular',
};

const difficultyColors = {
    Easy: 'var(--success)',
    Medium: 'var(--warning)',
    Hard: 'var(--danger)',
};

export default function RecipeCard({
    emoji = '🍽️',
    name = 'Recipe',
    cookTime = '30 min',
    calories = 400,
    difficulty = 'Easy',
    badge = 'Healthy',
    onClick,
    onLog,
}) {
    return (
        <div
            className="card"
            onClick={onClick}
            style={{ cursor: onClick ? 'pointer' : 'default' }}
        >
            {/* Emoji & Badge */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 16,
            }}>
                <span style={{ fontSize: '2.5rem' }}>{emoji}</span>
                <span className={`badge ${badgeClass[badge] || 'badge-healthy'}`}>
                    {badge}
                </span>
            </div>

            {/* Name */}
            <h3 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.1rem',
                marginBottom: 12,
                color: 'var(--text)',
            }}>
                {name}
            </h3>

            {/* Meta */}
            <div style={{
                display: 'flex',
                gap: 16,
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                marginBottom: onLog ? 12 : 0,
            }}>
                <span>⏱ {cookTime}</span>
                <span>🔥 {calories} kcal</span>
                <span style={{ color: difficultyColors[difficulty] }}>
                    ● {difficulty}
                </span>
            </div>

            {/* Log Button */}
            {onLog && (
                <button
                    onClick={(e) => { e.stopPropagation(); onLog({ name, calories }); }}
                    className="btn btn-secondary"
                    style={{ width: '100%', marginTop: 8, fontSize: '0.8rem', padding: '6px 12px' }}
                >
                    📝 Log This Meal
                </button>
            )}
        </div>
    );
}
