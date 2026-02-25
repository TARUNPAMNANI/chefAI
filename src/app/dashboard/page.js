'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { supabase } from '@/lib/supabase';
import CalorieRing from '@/components/CalorieRing';
import MacroBars from '@/components/MacroBars';
import StreakTracker from '@/components/StreakTracker';
import RecipeCard from '@/components/RecipeCard';
import LogMealModal from '@/components/LogMealModal';
import OnboardingModal from '@/components/OnboardingModal';
import { Plus } from 'lucide-react';
import styles from './dashboard.module.css';

const quickRecipes = [
    { emoji: '🥗', name: 'Grilled Chicken Salad', cookTime: '15 min', calories: 320, difficulty: 'Easy', badge: 'Healthy' },
    { emoji: '🍝', name: 'Garlic Butter Pasta', cookTime: '20 min', calories: 450, difficulty: 'Easy', badge: 'Quick' },
    { emoji: '🥘', name: 'Spicy Chickpea Stew', cookTime: '35 min', calories: 380, difficulty: 'Medium', badge: 'Popular' },
];

export default function DashboardPage() {
    const { profile, user } = useAuth();
    const toast = useToast();
    const [showLogModal, setShowLogModal] = useState(false);
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [todayLogs, setTodayLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    // Show onboarding for first-time users
    useEffect(() => {
        if (user && profile && !profile.full_name) {
            setShowOnboarding(true);
        }
    }, [user, profile]);

    const displayName = profile?.full_name || user?.user_metadata?.full_name || 'there';
    const firstName = displayName.split(' ')[0];
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
    const calorieGoal = profile?.calorie_goal || 2000;

    // Fetch today's calorie logs
    useEffect(() => {
        if (!user || !supabase) { setLoading(false); return; }

        const fetchLogs = async () => {
            const today = new Date();
            const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
            const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

            const { data, error } = await supabase
                .from('calorie_logs')
                .select('*')
                .eq('user_id', user.id)
                .gte('logged_at', startOfDay)
                .lt('logged_at', endOfDay)
                .order('logged_at', { ascending: true });

            if (!error && data) {
                setTodayLogs(data);
            }
            setLoading(false);
        };

        fetchLogs();
    }, [user]);

    // Calculate totals from real data
    const consumed = todayLogs.reduce((sum, log) => sum + (log.calories || 0), 0);
    const remaining = Math.max(0, calorieGoal - consumed);
    const totalProtein = Math.round(todayLogs.reduce((sum, log) => sum + (log.protein_g || 0), 0));
    const totalCarbs = Math.round(todayLogs.reduce((sum, log) => sum + (log.carbs_g || 0), 0));
    const totalFat = Math.round(todayLogs.reduce((sum, log) => sum + (log.fat_g || 0), 0));

    const handleMealLogged = (newLog) => {
        setTodayLogs(prev => [...prev, newLog]);
        toast.success(`${newLog.meal_name} logged! 🍽️`);
    };

    return (
        <ProtectedRoute>
            <div className={styles.dashboard}>
                <div className="page-header">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                        <div>
                            <h1>{greeting}, {firstName} 👋</h1>
                            <p>Here&apos;s your kitchen overview for today</p>
                        </div>
                        <button className="btn btn-primary" onClick={() => setShowLogModal(true)}>
                            <Plus size={18} />
                            Log Meal
                        </button>
                    </div>
                </div>

                {/* Top Row */}
                <div className={styles.topRow}>
                    {/* Calorie Ring */}
                    <div className={`card ${styles.calorieCard}`}>
                        <h3 style={{ marginBottom: 20, color: 'var(--text-secondary)' }}>Today&apos;s Calories</h3>
                        <div className={styles.ringCenter}>
                            {loading ? (
                                <div className={styles.ringSkeleton} />
                            ) : (
                                <CalorieRing consumed={consumed} goal={calorieGoal} />
                            )}
                        </div>
                        <div className={styles.calorieStats}>
                            <div>
                                <span className={styles.calLabel}>Consumed</span>
                                <span className={styles.calValue}>{consumed.toLocaleString()}</span>
                            </div>
                            <div>
                                <span className={styles.calLabel}>Remaining</span>
                                <span className={styles.calValue} style={{ color: 'var(--success)' }}>{remaining.toLocaleString()}</span>
                            </div>
                            <div>
                                <span className={styles.calLabel}>Goal</span>
                                <span className={styles.calValue} style={{ color: 'var(--info)' }}>{calorieGoal.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Macros */}
                    <div className={`card ${styles.macroCard}`}>
                        <h3 style={{ marginBottom: 20, color: 'var(--text-secondary)' }}>Macro Breakdown</h3>
                        {loading ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                                {[1, 2, 3].map(i => <div key={i} style={{ height: 40, background: 'var(--surface-hover)', borderRadius: 8, animation: 'shimmer 1.5s infinite' }} />)}
                            </div>
                        ) : (
                            <MacroBars protein={totalProtein} carbs={totalCarbs} fat={totalFat} />
                        )}
                    </div>
                </div>

                {/* Today's Meals Logged */}
                {todayLogs.length > 0 && (
                    <div className={`card ${styles.streakCard}`}>
                        <h3 style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>Today&apos;s Meals</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {todayLogs.map((log) => (
                                <div key={log.id} style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    padding: '8px 12px', background: 'var(--surface)', borderRadius: 'var(--radius-md)'
                                }}>
                                    <span style={{ color: 'var(--text)' }}>{log.meal_name}</span>
                                    <span style={{ color: 'var(--gold)', fontWeight: 600, fontSize: '0.9rem' }}>{log.calories} kcal</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Streak */}
                <div className={`card ${styles.streakCard}`}>
                    <div className={styles.streakHeader}>
                        <div>
                            <h3 style={{ color: 'var(--text-secondary)' }}>Weekly Streak</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                                {todayLogs.length > 0 ? 'Great job logging today! 🔥' : 'Log a meal to keep your streak going!'}
                            </p>
                        </div>
                        <div className={styles.streakBadge}>🔥 {todayLogs.length > 0 ? '1' : '0'} Days</div>
                    </div>
                    <StreakTracker streak={todayLogs.length > 0 ? 1 : 0} activeDays={todayLogs.length > 0 ? [['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]] : []} />
                </div>

                {/* Quick Recipes */}
                <div className={styles.recipesSection}>
                    <h3 style={{ marginBottom: 16, color: 'var(--text-secondary)' }}>Quick Recipe Ideas</h3>
                    <div className="card-grid">
                        {quickRecipes.map((recipe) => (
                            <RecipeCard
                                key={recipe.name}
                                {...recipe}
                                onLog={() => setShowLogModal(true)}
                            />
                        ))}
                    </div>
                </div>

                {/* Log Meal Modal */}
                <LogMealModal
                    isOpen={showLogModal}
                    onClose={() => setShowLogModal(false)}
                    onLogged={handleMealLogged}
                />

                {/* Onboarding */}
                {showOnboarding && (
                    <OnboardingModal onComplete={() => setShowOnboarding(false)} />
                )}
            </div>
        </ProtectedRoute>
    );
}
