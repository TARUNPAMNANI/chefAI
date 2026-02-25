'use client';

export default function IngredientTag({ name, onRemove, suggestion = false, onAdd }) {
    if (suggestion) {
        return (
            <button className="tag tag-suggestion" onClick={() => onAdd && onAdd(name)}>
                + {name}
            </button>
        );
    }

    return (
        <span className="tag">
            {name}
            {onRemove && (
                <button className="tag-remove" onClick={() => onRemove(name)} aria-label={`Remove ${name}`}>
                    ✕
                </button>
            )}
        </span>
    );
}
