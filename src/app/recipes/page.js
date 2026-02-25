'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import RecipeCard from '@/components/RecipeCard';
import LogMealModal from '@/components/LogMealModal';
import { Sparkles, Loader2 } from 'lucide-react';
import styles from './recipes.module.css';

const defaultRecipes = [
    { emoji: '🥗', name: 'Grilled Chicken Salad', cookTime: '15 min', calories: 320, difficulty: 'Easy', badge: 'Healthy' },
    { emoji: '🍝', name: 'Garlic Butter Pasta', cookTime: '20 min', calories: 450, difficulty: 'Easy', badge: 'Quick' },
    { emoji: '🥘', name: 'Spicy Chickpea Stew', cookTime: '35 min', calories: 380, difficulty: 'Medium', badge: 'Popular' },
    { emoji: '🌮', name: 'Fish Tacos', cookTime: '25 min', calories: 410, difficulty: 'Medium', badge: 'Popular' },
    { emoji: '🍜', name: 'Miso Ramen', cookTime: '30 min', calories: 520, difficulty: 'Medium', badge: 'Popular' },
    { emoji: '🥞', name: 'Protein Pancakes', cookTime: '10 min', calories: 280, difficulty: 'Easy', badge: 'Healthy' },
];

export default function RecipesPage() {
    const { user } = useAuth();
    const [activeFilter, setActiveFilter] = useState('All');
    const [recipes, setRecipes] = useState(defaultRecipes);
    const [generating, setGenerating] = useState(false);
    const [aiGenerated, setAiGenerated] = useState(false);
    const [showLogModal, setShowLogModal] = useState(false);
    const [logPrefill, setLogPrefill] = useState({});
    const [ingredients, setIngredients] = useState([]);

    const filters = ['All', 'Healthy', 'Quick', 'Popular'];

    // Fetch pantry ingredients
    useEffect(() => {
        if (!user || !supabase) return;
        const fetchPantry = async () => {
            const { data } = await supabase
                .from('pantry')
                .select('ingredient')
                .eq('user_id', user.id);
            if (data) setIngredients(data.map(d => d.ingredient));
        };
        fetchPantry();
    }, [user]);

    const generateRecipes = async () => {
        if (ingredients.length === 0) {
            alert('Add some ingredients to your pantry first!');
            return;
        }
        setGenerating(true);
        try {
            const res = await fetch('/api/generate-recipes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ingredients }),
            });
            const data = await res.json();
            if (data.recipes && data.recipes.length > 0) {
                setRecipes(data.recipes);
                setAiGenerated(true);
                setActiveFilter('All');
            }
        } catch (err) {
            console.error('Error generating recipes:', err);
        } finally {
            setGenerating(false);
        }
    };

    const handleLog = (recipe) => {
        setLogPrefill({ name: recipe.name, calories: recipe.calories });
        setShowLogModal(true);
    };

    const filteredRecipes = activeFilter === 'All'
        ? recipes
        : recipes.filter(r => r.badge === activeFilter);

    return (
        <ProtectedRoute>
            <div className={styles.recipes}>
                <div className="page-header">
                    <div className={styles.headerRow}>
                        <div>
                            <h1>Recipes 📖</h1>
                            <p>{aiGenerated ? 'AI-generated based on your pantry' : 'Discover delicious meals'}</p>
                        </div>
                        <button
                            className="btn btn-primary"
                            onClick={generateRecipes}
                            disabled={generating}
                        >
                            {generating ? (
                                <>
                                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={16} />
                                    Generate with AI
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className={styles.filters}>
                    {filters.map(f => (
                        <button
                            key={f}
                            className={`${styles.filterBtn} ${activeFilter === f ? styles.filterActive : ''}`}
                            onClick={() => setActiveFilter(f)}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                {/* Recipes Grid */}
                {generating ? (
                    <div className="card-grid">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className={styles.recipeSkeleton}>
                                <div className={styles.skeletonEmoji} />
                                <div className={styles.skeletonLine} />
                                <div className={styles.skeletonLineShort} />
                            </div>
                        ))}
                    </div>
                ) : filteredRecipes.length > 0 ? (
                    <div className="card-grid">
                        {filteredRecipes.map((recipe, i) => (
                            <RecipeCard
                                key={`${recipe.name}-${i}`}
                                {...recipe}
                                onLog={() => handleLog(recipe)}
                            />
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                        <p>No recipes match this filter. Try &quot;All&quot; or generate new ones with AI!</p>
                    </div>
                )}

                <LogMealModal
                    isOpen={showLogModal}
                    onClose={() => setShowLogModal(false)}
                    prefill={logPrefill}
                    onLogged={() => setShowLogModal(false)}
                />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        </ProtectedRoute>
    );
}
