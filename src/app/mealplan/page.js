'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import styles from './mealplan.module.css';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const mealTimes = ['Breakfast', 'Lunch', 'Dinner'];

function getWeekStart() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    return monday.toISOString().split('T')[0];
}

export default function MealPlanPage() {
    const { user } = useAuth();
    const [plan, setPlan] = useState({});
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null); // { day, mealTime }
    const [editName, setEditName] = useState('');
    const [editCalories, setEditCalories] = useState('');
    const [saving, setSaving] = useState(false);
    const weekStart = getWeekStart();

    // Fetch meal plan from DB
    useEffect(() => {
        if (!user || !supabase) { setLoading(false); return; }

        const fetchPlan = async () => {
            const { data, error } = await supabase
                .from('meal_plans')
                .select('*')
                .eq('user_id', user.id)
                .eq('week_start', weekStart);

            if (!error && data) {
                const planMap = {};
                data.forEach(item => {
                    if (!planMap[item.day]) planMap[item.day] = {};
                    planMap[item.day][item.meal_time] = {
                        id: item.id,
                        name: item.meal_name,
                        calories: item.calories,
                    };
                });
                setPlan(planMap);
            }
            setLoading(false);
        };

        fetchPlan();
    }, [user, weekStart]);

    const getDayCalories = (day) =>
        mealTimes.reduce((sum, t) => sum + (plan[day]?.[t]?.calories || 0), 0);

    const startEdit = (day, mealTime) => {
        const existing = plan[day]?.[mealTime];
        setEditing({ day, mealTime });
        setEditName(existing?.name || '');
        setEditCalories(existing?.calories || '');
    };

    const cancelEdit = () => {
        setEditing(null);
        setEditName('');
        setEditCalories('');
    };

    const saveMeal = async () => {
        if (!supabase || !user || !editing || !editName.trim()) return;
        setSaving(true);

        const { day, mealTime } = editing;
        const existing = plan[day]?.[mealTime];

        if (existing?.id) {
            // Update
            const { error } = await supabase
                .from('meal_plans')
                .update({ meal_name: editName.trim(), calories: Number(editCalories) || 0 })
                .eq('id', existing.id);

            if (!error) {
                setPlan(prev => ({
                    ...prev,
                    [day]: {
                        ...prev[day],
                        [mealTime]: { ...existing, name: editName.trim(), calories: Number(editCalories) || 0 },
                    },
                }));
            }
        } else {
            // Insert
            const { data, error } = await supabase
                .from('meal_plans')
                .insert({
                    user_id: user.id,
                    week_start: weekStart,
                    day,
                    meal_time: mealTime,
                    meal_name: editName.trim(),
                    calories: Number(editCalories) || 0,
                })
                .select()
                .single();

            if (!error && data) {
                setPlan(prev => ({
                    ...prev,
                    [day]: {
                        ...prev[day],
                        [mealTime]: { id: data.id, name: data.meal_name, calories: data.calories },
                    },
                }));
            }
        }

        setSaving(false);
        cancelEdit();
    };

    const deleteMeal = async (day, mealTime) => {
        const existing = plan[day]?.[mealTime];
        if (!existing?.id || !supabase) return;

        const { error } = await supabase
            .from('meal_plans')
            .delete()
            .eq('id', existing.id);

        if (!error) {
            setPlan(prev => {
                const newPlan = { ...prev };
                if (newPlan[day]) {
                    const newDay = { ...newPlan[day] };
                    delete newDay[mealTime];
                    newPlan[day] = newDay;
                }
                return newPlan;
            });
        }
    };

    return (
        <ProtectedRoute>
            <div className={styles.mealplan}>
                <div className="page-header">
                    <div className={styles.headerRow}>
                        <div>
                            <h1>Meal Plan 📅</h1>
                            <p>Plan your meals for the week</p>
                        </div>
                        <div className={styles.weekBadge}>Week of {new Date(weekStart + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    </div>
                </div>

                <div className={styles.scheduleGrid}>
                    {/* Header */}
                    <div className={styles.gridHeader}>
                        <div className={styles.dayLabel}></div>
                        {mealTimes.map(t => (
                            <div key={t} className={styles.mealTimeLabel}>{t}</div>
                        ))}
                        <div className={styles.mealTimeLabel}>Total</div>
                    </div>

                    {/* Days */}
                    {days.map(day => (
                        <div key={day} className={styles.dayRow}>
                            <div className={styles.dayLabel}>
                                <span className={styles.dayName}>{day.slice(0, 3)}</span>
                            </div>
                            {mealTimes.map(t => {
                                const meal = plan[day]?.[t];
                                const isEditing = editing?.day === day && editing?.mealTime === t;

                                return (
                                    <div key={t} className={styles.mealSlot}>
                                        {loading ? (
                                            <div className={styles.mealSkeleton} />
                                        ) : isEditing ? (
                                            <div className={styles.editForm}>
                                                <input
                                                    type="text"
                                                    className="input-field"
                                                    placeholder="Meal name"
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    style={{ fontSize: '0.75rem', padding: '6px 8px' }}
                                                    autoFocus
                                                />
                                                <input
                                                    type="number"
                                                    className="input-field"
                                                    placeholder="kcal"
                                                    value={editCalories}
                                                    onChange={(e) => setEditCalories(e.target.value)}
                                                    style={{ fontSize: '0.75rem', padding: '6px 8px', width: 70 }}
                                                />
                                                <div style={{ display: 'flex', gap: 4 }}>
                                                    <button onClick={saveMeal} disabled={saving} style={{ fontSize: '0.7rem', padding: '4px 8px', color: 'var(--success)', cursor: 'pointer' }}>
                                                        ✓
                                                    </button>
                                                    <button onClick={cancelEdit} style={{ fontSize: '0.7rem', padding: '4px 8px', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                                        ✕
                                                    </button>
                                                </div>
                                            </div>
                                        ) : meal ? (
                                            <div onClick={() => startEdit(day, t)} style={{ cursor: 'pointer' }}>
                                                <span className={styles.mealName}>{meal.name}</span>
                                                <span className={styles.mealCal}>{meal.calories} kcal</span>
                                            </div>
                                        ) : (
                                            <button
                                                className={styles.addMealBtn}
                                                onClick={() => startEdit(day, t)}
                                            >
                                                + Add
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                            <div className={styles.dayTotal}>
                                {getDayCalories(day) > 0 ? `${getDayCalories(day)} kcal` : '—'}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </ProtectedRoute>
    );
}
