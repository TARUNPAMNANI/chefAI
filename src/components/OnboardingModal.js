'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { ChefHat, Target, ShoppingBasket, ArrowRight, Check } from 'lucide-react';

const commonIngredients = [
    'Chicken', 'Rice', 'Eggs', 'Onion', 'Garlic', 'Tomatoes',
    'Olive Oil', 'Butter', 'Pasta', 'Cheese', 'Lemon', 'Potatoes',
    'Spinach', 'Salmon', 'Bell Pepper', 'Mushrooms',
];

export default function OnboardingModal({ onComplete }) {
    const { user, refreshProfile } = useAuth();
    const toast = useToast();
    const [step, setStep] = useState(0);
    const [name, setName] = useState('');
    const [calorieGoal, setCalorieGoal] = useState(2000);
    const [selectedIngredients, setSelectedIngredients] = useState([]);
    const [saving, setSaving] = useState(false);

    const toggleIngredient = (ing) => {
        setSelectedIngredients(prev =>
            prev.includes(ing) ? prev.filter(i => i !== ing) : [...prev, ing]
        );
    };

    const handleFinish = async () => {
        if (!user || !supabase) return;
        setSaving(true);

        try {
            // Save profile
            await supabase
                .from('profiles')
                .update({ full_name: name.trim() || 'Chef', calorie_goal: calorieGoal })
                .eq('id', user.id);

            // Add selected ingredients to pantry
            if (selectedIngredients.length > 0) {
                const rows = selectedIngredients.map(ing => ({
                    user_id: user.id,
                    ingredient: ing,
                }));
                await supabase.from('pantry').insert(rows);
            }

            await refreshProfile();
            toast.success('Welcome aboard! 🎉');
            onComplete();
        } catch (err) {
            console.error('Onboarding error:', err);
            toast.error('Something went wrong. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const steps = [
        // Step 1: Welcome + Name
        <div key="welcome">
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>👨‍🍳</div>
            <h2>Welcome to Digital Chef!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6 }}>
                Your AI-powered kitchen companion. Let&apos;s get you set up in 30 seconds.
            </p>
            <div className="form-group">
                <label>What should we call you?</label>
                <input
                    type="text"
                    className="input-field"
                    placeholder="Your name..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                />
            </div>
            <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 24, padding: '14px' }}
                onClick={() => setStep(1)}
                disabled={!name.trim()}
            >
                Continue <ArrowRight size={16} />
            </button>
        </div>,

        // Step 2: Calorie Goal
        <div key="goal">
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎯</div>
            <h2>Set Your Daily Goal</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                How many calories would you like to target per day?
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
                {[1500, 1800, 2000, 2200, 2500].map(v => (
                    <button
                        key={v}
                        onClick={() => setCalorieGoal(v)}
                        style={{
                            padding: '10px 20px',
                            borderRadius: 'var(--radius-full)',
                            border: `1px solid ${calorieGoal === v ? 'var(--gold)' : 'var(--surface-border)'}`,
                            background: calorieGoal === v ? 'var(--gold-glow)' : 'var(--surface)',
                            color: calorieGoal === v ? 'var(--gold)' : 'var(--text-secondary)',
                            fontWeight: calorieGoal === v ? 600 : 400,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        {v} kcal
                    </button>
                ))}
            </div>
            <button
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px' }}
                onClick={() => setStep(2)}
            >
                Continue <ArrowRight size={16} />
            </button>
        </div>,

        // Step 3: Quick Pantry
        <div key="pantry">
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>🧺</div>
            <h2>Stock Your Pantry</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                Tap ingredients you have at home — the AI Chef will use these to suggest recipes.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
                {commonIngredients.map(ing => {
                    const selected = selectedIngredients.includes(ing);
                    return (
                        <button
                            key={ing}
                            onClick={() => toggleIngredient(ing)}
                            style={{
                                padding: '8px 16px',
                                borderRadius: 'var(--radius-full)',
                                border: `1px solid ${selected ? 'var(--gold)' : 'var(--surface-border)'}`,
                                background: selected ? 'var(--gold-glow)' : 'var(--surface)',
                                color: selected ? 'var(--gold)' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                fontSize: '0.85rem',
                            }}
                        >
                            {selected ? '✓ ' : '+ '}{ing}
                        </button>
                    );
                })}
            </div>
            <button
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px' }}
                onClick={handleFinish}
                disabled={saving}
            >
                {saving ? 'Setting up...' : `Let's Cook! 🚀`}
            </button>
            <button
                onClick={handleFinish}
                disabled={saving}
                style={{
                    width: '100%',
                    padding: '12px',
                    marginTop: 8,
                    color: 'var(--text-muted)',
                    fontSize: '0.85rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                }}
            >
                Skip for now
            </button>
        </div>,
    ];

    // Progress dots
    const progressDots = (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
            {[0, 1, 2].map(i => (
                <div
                    key={i}
                    style={{
                        width: i === step ? 24 : 8,
                        height: 8,
                        borderRadius: 4,
                        background: i <= step ? 'var(--gold)' : 'var(--surface-border)',
                        transition: 'all 0.3s ease',
                    }}
                />
            ))}
        </div>
    );

    return (
        <div className="modal-overlay">
            <div className="modal-card">
                {progressDots}
                {steps[step]}
            </div>
        </div>
    );
}
