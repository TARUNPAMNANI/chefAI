'use client';

import { useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { supabase } from '@/lib/supabase';
import { User, Target, Bell, LogOut, Loader2 } from 'lucide-react';
import styles from './settings.module.css';

export default function SettingsPage() {
    const { profile, user, signOut, refreshProfile } = useAuth();
    const toast = useToast();
    const [name, setName] = useState(profile?.full_name || user?.user_metadata?.full_name || '');
    const [calorieGoal, setCalorieGoal] = useState(profile?.calorie_goal || 2000);
    const [emailReminders, setEmailReminders] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingGoal, setSavingGoal] = useState(false);

    const handleSaveProfile = async () => {
        if (!user || !supabase) return;
        setSavingProfile(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ full_name: name.trim() })
                .eq('id', user.id);

            if (error) throw error;
            await refreshProfile();
            toast.success('Profile updated successfully!');
        } catch (err) {
            console.error('Save profile error:', err);
            toast.error('Failed to save profile');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleUpdateGoal = async () => {
        if (!user || !supabase) return;
        setSavingGoal(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ calorie_goal: calorieGoal })
                .eq('id', user.id);

            if (error) throw error;
            await refreshProfile();
            toast.success(`Calorie goal set to ${calorieGoal} kcal/day`);
        } catch (err) {
            console.error('Update goal error:', err);
            toast.error('Failed to update calorie goal');
        } finally {
            setSavingGoal(false);
        }
    };

    return (
        <ProtectedRoute>
            <div className={styles.settings}>
                <div className="page-header">
                    <h1>Settings ⚙️</h1>
                    <p>Manage your account preferences</p>
                </div>

                <div className={styles.sections}>
                    {/* Profile */}
                    <div className={`card ${styles.section}`}>
                        <div className={styles.sectionHeader}>
                            <User size={20} />
                            <h3>Profile</h3>
                        </div>
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                className="input-field"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div className="form-group" style={{ marginTop: 16 }}>
                            <label>Email</label>
                            <input
                                type="email"
                                className="input-field"
                                value={profile?.email || user?.email || ''}
                                disabled
                                style={{ opacity: 0.5 }}
                            />
                        </div>
                        <button
                            className="btn btn-primary"
                            style={{ marginTop: 20 }}
                            onClick={handleSaveProfile}
                            disabled={savingProfile}
                        >
                            {savingProfile ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</> : 'Save Changes'}
                        </button>
                    </div>

                    {/* Calorie Goal */}
                    <div className={`card ${styles.section}`}>
                        <div className={styles.sectionHeader}>
                            <Target size={20} />
                            <h3>Daily Calorie Goal</h3>
                        </div>
                        <div className={styles.goalInput}>
                            <input
                                type="number"
                                className="input-field"
                                value={calorieGoal}
                                onChange={(e) => setCalorieGoal(Number(e.target.value))}
                                min={1000}
                                max={5000}
                                step={50}
                            />
                            <span className={styles.goalUnit}>kcal / day</span>
                        </div>
                        <div className={styles.goalPresets}>
                            {[1500, 1800, 2000, 2200, 2500].map((v) => (
                                <button
                                    key={v}
                                    className={`${styles.presetBtn} ${calorieGoal === v ? styles.presetActive : ''}`}
                                    onClick={() => setCalorieGoal(v)}
                                >
                                    {v}
                                </button>
                            ))}
                        </div>
                        <button
                            className="btn btn-primary"
                            style={{ marginTop: 20 }}
                            onClick={handleUpdateGoal}
                            disabled={savingGoal}
                        >
                            {savingGoal ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Updating...</> : 'Update Goal'}
                        </button>
                    </div>

                    {/* Notifications */}
                    <div className={`card ${styles.section}`}>
                        <div className={styles.sectionHeader}>
                            <Bell size={20} />
                            <h3>Notifications</h3>
                        </div>
                        <div className={styles.toggleRow}>
                            <div>
                                <p className={styles.toggleLabel}>Daily Meal Reminders</p>
                                <p className={styles.toggleSub}>Get reminded at 8 AM to plan your meals</p>
                            </div>
                            <button
                                className={`${styles.toggle} ${emailReminders ? styles.toggleOn : ''}`}
                                onClick={() => setEmailReminders(!emailReminders)}
                            >
                                <span className={styles.toggleKnob} />
                            </button>
                        </div>
                        <div className={styles.toggleRow}>
                            <div>
                                <p className={styles.toggleLabel}>Calorie Alert</p>
                                <p className={styles.toggleSub}>Get notified when you exceed your daily goal</p>
                            </div>
                            <button className={`${styles.toggle} ${styles.toggleOn}`}>
                                <span className={styles.toggleKnob} />
                            </button>
                        </div>
                    </div>

                    {/* Sign Out */}
                    <div className={`card ${styles.section}`} style={{ borderColor: 'rgba(248, 113, 113, 0.2)' }}>
                        <div className={styles.sectionHeader}>
                            <LogOut size={20} style={{ color: 'var(--danger)' }} />
                            <h3 style={{ color: 'var(--danger)' }}>Sign Out</h3>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
                            You will be redirected to the login screen.
                        </p>
                        <button onClick={signOut} className="btn btn-secondary" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                            <LogOut size={16} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </ProtectedRoute>
    );
}

