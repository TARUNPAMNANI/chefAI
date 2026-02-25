'use client';

import Link from 'next/link';

export default function NotFound() {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '60vh',
            flexDirection: 'column',
            gap: 16,
            textAlign: 'center',
        }}>
            <span style={{ fontSize: '4rem' }}>🍽️</span>
            <h1 style={{ fontFamily: 'var(--font-heading)', color: 'var(--gold)', fontSize: '2rem' }}>
                Page Not Found
            </h1>
            <p style={{ color: 'var(--text-muted)', maxWidth: 400 }}>
                Looks like this recipe doesn&apos;t exist. Let&apos;s get you back to the kitchen.
            </p>
            <Link
                href="/dashboard"
                className="btn btn-primary"
                style={{ marginTop: 8 }}
            >
                Back to Dashboard
            </Link>
        </div>
    );
}
