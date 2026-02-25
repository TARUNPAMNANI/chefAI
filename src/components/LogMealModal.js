'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { X } from 'lucide-react';
import styles from './LogMealModal.module.css';

export default function LogMealModal({ isOpen, onClose, onLogged, prefill = {} }) {
    const { user, profile } = useAuth();
    const [mealName, setMealName] = useState(prefill.name || '');
    const [calories, setCalories] = useState(prefill.calories || '');
    const [protein, setProtein] = useState(prefill.protein || '');
    const [carbs, setCarbs] = useState(prefill.carbs || '');
    const [fat, setFat] = useState(prefill.fat || '');
    const [saving, setSaving] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!supabase || !user || !mealName.trim() || !calories) return;

        setSaving(true);
        const { data, error } = await supabase
            .from('calorie_logs')
            .insert({
                user_id: user.id,
                meal_name: mealName.trim(),
                calories: Number(calories),
                protein_g: Number(protein) || 0,
                carbs_g: Number(carbs) || 0,
                fat_g: Number(fat) || 0,
            })
            .select()
            .single();

        setSaving(false);

        if (error) {
            console.error('Error logging meal:', error);
        } else {
            onLogged && onLogged(data);

            // Fire calorie alert webhook (non-blocking)
            triggerCalorieAlert(data);

            onClose();
            setMealName('');
            setCalories('');
            setProtein('');
            setCarbs('');
            setFat('');
        }
    };

    const triggerCalorieAlert = async (loggedMeal) => {
        try {
            // Get today's total
            const today = new Date();
            const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();

            const { data: todayLogs } = await supabase
                .from('calorie_logs')
                .select('calories')
                .eq('user_id', user.id)
                .gte('logged_at', startOfDay);

            const totalToday = (todayLogs || []).reduce((sum, l) => sum + (l.calories || 0), 0);

            await fetch('/api/zapier/calorie-alert', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: user.email,
                    name: profile?.full_name || 'Chef',
                    mealName: loggedMeal.meal_name,
                    calories: loggedMeal.calories,
                    totalToday,
                    calorieGoal: profile?.calorie_goal || 2000,
                }),
            });
        } catch (err) {
            // Non-blocking — don't fail the UI if webhook fails
            console.error('Calorie alert error:', err);
        }
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <h3>Log a Meal 🍽️</h3>
                    <button onClick={onClose} className={styles.closeBtn}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className="form-group">
                        <label>Meal Name *</label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="e.g. Grilled Chicken Salad"
                            value={mealName}
                            onChange={(e) => setMealName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Calories *</label>
                        <input
                            type="number"
                            className="input-field"
                            placeholder="e.g. 420"
                            value={calories}
                            onChange={(e) => setCalories(e.target.value)}
                            required
                            min={0}
                        />
                    </div>

                    <div className={styles.macroRow}>
                        <div className="form-group">
                            <label>Protein (g)</label>
                            <input
                                type="number"
                                className="input-field"
                                placeholder="0"
                                value={protein}
                                onChange={(e) => setProtein(e.target.value)}
                                min={0}
                            />
                        </div>
                        <div className="form-group">
                            <label>Carbs (g)</label>
                            <input
                                type="number"
                                className="input-field"
                                placeholder="0"
                                value={carbs}
                                onChange={(e) => setCarbs(e.target.value)}
                                min={0}
                            />
                        </div>
                        <div className="form-group">
                            <label>Fat (g)</label>
                            <input
                                type="number"
                                className="input-field"
                                placeholder="0"
                                value={fat}
                                onChange={(e) => setFat(e.target.value)}
                                min={0}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={saving || !mealName.trim() || !calories}
                        style={{ width: '100%', padding: 12, marginTop: 8 }}
                    >
                        {saving ? 'Saving...' : 'Log Meal'}
                    </button>
                </form>
            </div>
        </div>
    );
}
