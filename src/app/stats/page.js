'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import { Flame, Zap, BookOpen, Dumbbell, TrendingDown, Target } from 'lucide-react';
import styles from './stats.module.css';

export default function StatsPage() {
    const { user, profile } = useAuth();
    const [todayStats, setTodayStats] = useState({ calories: 0, protein: 0, meals: 0 });
    const [streak, setStreak] = useState(0);
    const [totalLogs, setTotalLogs] = useState(0);
    const [weeklyTrend, setWeeklyTrend] = useState([0, 0, 0, 0, 0, 0, 0]);
    const [loading, setLoading] = useState(true);

    const calorieGoal = profile?.calorie_goal || 2000;

    useEffect(() => {
        if (!user || !supabase) { setLoading(false); return; }

        const fetchStats = async () => {
            try {
                const now = new Date();
                const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
                const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString();

                // Today's logs
                const { data: todayLogs } = await supabase
                    .from('calorie_logs')
                    .select('*')
                    .eq('user_id', user.id)
                    .gte('logged_at', startOfToday)
                    .lt('logged_at', endOfToday);

                const logs = todayLogs || [];
                setTodayStats({
                    calories: logs.reduce((sum, l) => sum + (l.calories || 0), 0),
                    protein: Math.round(logs.reduce((sum, l) => sum + (l.protein_g || 0), 0)),
                    meals: logs.length,
                });

                // Total logs count
                const { count } = await supabase
                    .from('calorie_logs')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', user.id);
                setTotalLogs(count || 0);

                // Last 7 days trend
                const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
                const { data: weekLogs } = await supabase
                    .from('calorie_logs')
                    .select('calories, logged_at')
                    .eq('user_id', user.id)
                    .gte('logged_at', sevenDaysAgo.toISOString())
                    .lt('logged_at', endOfToday);

                // Group by day
                const dailyCals = [0, 0, 0, 0, 0, 0, 0];
                (weekLogs || []).forEach(log => {
                    const logDate = new Date(log.logged_at);
                    const dayIndex = Math.floor((logDate - sevenDaysAgo) / (1000 * 60 * 60 * 24));
                    if (dayIndex >= 0 && dayIndex < 7) {
                        dailyCals[dayIndex] += log.calories || 0;
                    }
                });
                setWeeklyTrend(dailyCals);

                // Streak: count consecutive days with at least 1 log going backwards from today
                let streakCount = 0;
                for (let i = 0; i < 30; i++) {
                    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
                    const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
                    const { count: dayCount } = await supabase
                        .from('calorie_logs')
                        .select('*', { count: 'exact', head: true })
                        .eq('user_id', user.id)
                        .gte('logged_at', dayStart.toISOString())
                        .lt('logged_at', dayEnd.toISOString());

                    if ((dayCount || 0) > 0) {
                        streakCount++;
                    } else if (i > 0) {
                        break; // streak broken (skip today if 0)
                    }
                }
                setStreak(streakCount);

            } catch (err) {
                console.error('Stats fetch error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user, profile]);

    const remaining = Math.max(0, calorieGoal - todayStats.calories);
    const goalDiff = calorieGoal - todayStats.calories;

    const stats = [
        {
            icon: Flame,
            label: 'Calories Today',
            value: todayStats.calories.toLocaleString(),
            sub: `${remaining.toLocaleString()} remaining`,
            color: 'var(--gold)',
        },
        {
            icon: Zap,
            label: 'Day Streak',
            value: `${streak}`,
            sub: streak > 0 ? 'Keep it up! 🔥' : 'Log a meal to start',
            color: 'var(--warning)',
        },
        {
            icon: BookOpen,
            label: 'Meals Logged',
            value: `${totalLogs}`,
            sub: `Today: ${todayStats.meals}`,
            color: 'var(--info)',
        },
        {
            icon: Dumbbell,
            label: 'Protein Today',
            value: `${todayStats.protein}g`,
            sub: 'Goal: 150g',
            color: 'var(--success)',
        },
        {
            icon: TrendingDown,
            label: 'Weight Progress',
            value: '—',
            sub: 'Coming soon',
            color: '#c084fc',
        },
        {
            icon: Target,
            label: 'Goal Status',
            value: goalDiff >= 0 ? `-${goalDiff}` : `+${Math.abs(goalDiff)}`,
            sub: goalDiff >= 0 ? 'Calories under goal' : 'Calories over goal',
            color: goalDiff >= 0 ? 'var(--success)' : 'var(--danger)',
        },
    ];

    // Day labels for 7-day trend
    const dayLabels = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        dayLabels.push(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]);
    }

    return (
        <ProtectedRoute>
            <div className={styles.stats}>
                <div className="page-header">
                    <h1>Statistics 📊</h1>
                    <p>Track your nutrition and cooking journey</p>
                </div>

                {loading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="stat-card" style={{ height: 140, opacity: 0.5 }}>
                                <div style={{ height: 20, width: '60%', background: 'var(--surface-hover)', borderRadius: 8 }} />
                                <div style={{ height: 32, width: '40%', background: 'var(--surface-hover)', borderRadius: 8, marginTop: 8 }} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        <div className={styles.grid}>
                            {stats.map(({ icon: Icon, label, value, sub, color }) => (
                                <div key={label} className="stat-card">
                                    <div className={styles.iconCircle} style={{ background: `${color}15`, color }}>
                                        <Icon size={22} />
                                    </div>
                                    <span className="stat-label">{label}</span>
                                    <span className="stat-value" style={{ color }}>{value}</span>
                                    <span className="stat-sub">{sub}</span>
                                </div>
                            ))}
                        </div>

                        {/* Weekly Trend */}
                        <div className={`card ${styles.trendCard}`}>
                            <h3 style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>7-Day Calorie Trend</h3>
                            <div className={styles.trendBars}>
                                {weeklyTrend.map((cal, i) => {
                                    const pct = cal > 0 ? (cal / (calorieGoal * 1.25)) * 100 : 0;
                                    const overGoal = cal > calorieGoal;
                                    return (
                                        <div key={i} className={styles.trendCol}>
                                            <div className={styles.trendBarTrack}>
                                                <div
                                                    className={styles.trendBarFill}
                                                    style={{
                                                        height: `${Math.min(pct, 100)}%`,
                                                        background: overGoal
                                                            ? 'linear-gradient(to top, var(--danger), var(--warning))'
                                                            : 'linear-gradient(to top, var(--gold), var(--gold-dim))',
                                                    }}
                                                />
                                            </div>
                                            <span className={styles.trendBarLabel}>{dayLabels[i]}</span>
                                            <span className={styles.trendBarCal}>{cal > 0 ? cal : '—'}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className={styles.trendLegend}>
                                <span><span className={styles.legendDot} style={{ background: 'var(--gold)' }} /> Under goal</span>
                                <span><span className={styles.legendDot} style={{ background: 'var(--danger)' }} /> Over goal</span>
                                <span style={{ color: 'var(--text-muted)' }}>Goal: {calorieGoal.toLocaleString()} kcal</span>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </ProtectedRoute>
    );
}
