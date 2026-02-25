'use client';

export default function ChatMessage({ role = 'assistant', content = '' }) {
    const isUser = role === 'user';

    return (
        <div style={{
            display: 'flex',
            justifyContent: isUser ? 'flex-end' : 'flex-start',
            animation: 'fadeIn 0.3s ease',
        }}>
            <div style={{
                display: 'flex',
                gap: 10,
                maxWidth: '75%',
                flexDirection: isUser ? 'row-reverse' : 'row',
                alignItems: 'flex-start',
            }}>
                {/* Avatar */}
                <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: isUser ? 'var(--gold)' : 'var(--surface)',
                    border: isUser ? 'none' : '1px solid var(--surface-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.85rem',
                    flexShrink: 0,
                }}>
                    {isUser ? '👤' : '👨‍🍳'}
                </div>

                {/* Bubble */}
                <div style={{
                    background: isUser ? 'var(--gold)' : 'var(--surface)',
                    color: isUser ? 'var(--bg)' : 'var(--text)',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-lg)',
                    borderTopRightRadius: isUser ? '4px' : 'var(--radius-lg)',
                    borderTopLeftRadius: isUser ? 'var(--radius-lg)' : '4px',
                    fontSize: '0.9rem',
                    lineHeight: 1.6,
                    border: isUser ? 'none' : '1px solid var(--surface-border)',
                    whiteSpace: 'pre-wrap',
                }}>
                    {content}
                </div>
            </div>
        </div>
    );
}
