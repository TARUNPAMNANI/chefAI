'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { supabase } from '@/lib/supabase';
import IngredientTag from '@/components/IngredientTag';
import styles from './pantry.module.css';

const commonSuggestions = [
    'Chicken', 'Rice', 'Eggs', 'Onion', 'Garlic', 'Tomatoes',
    'Olive Oil', 'Butter', 'Pasta', 'Bell Pepper', 'Cheese',
    'Lemon', 'Potatoes', 'Spinach', 'Broccoli', 'Salmon',
    'Avocado', 'Mushrooms', 'Ginger', 'Coconut Milk',
];

export default function PantryPage() {
    const { user } = useAuth();
    const toast = useToast();
    const [ingredients, setIngredients] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [loading, setLoading] = useState(true);

    // Fetch pantry from DB
    useEffect(() => {
        if (!user || !supabase) return;
        const fetchPantry = async () => {
            setLoading(true);
            const { data, error } = await supabase
                .from('pantry')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: true });

            if (!error && data) {
                setIngredients(data.map(item => ({ id: item.id, name: item.ingredient })));
            }
            setLoading(false);
        };
        fetchPantry();
    }, [user]);

    const addIngredient = async (name) => {
        const trimmed = name.trim();
        if (!trimmed || ingredients.some(i => i.name === trimmed) || !supabase || !user) return;

        // Optimistic update
        const tempId = crypto.randomUUID();
        setIngredients(prev => [...prev, { id: tempId, name: trimmed }]);
        setInputValue('');

        const { data, error } = await supabase
            .from('pantry')
            .insert({ user_id: user.id, ingredient: trimmed })
            .select()
            .single();

        if (error) {
            // Rollback
            setIngredients(prev => prev.filter(i => i.id !== tempId));
            console.error('Error adding ingredient:', error);
            toast.error('Failed to add ingredient');
        } else {
            // Replace temp ID with real ID
            setIngredients(prev => prev.map(i => i.id === tempId ? { id: data.id, name: data.ingredient } : i));
            toast.success(`${trimmed} added to pantry`);
        }
    };

    const removeIngredient = async (name) => {
        const item = ingredients.find(i => i.name === name);
        if (!item || !supabase) return;

        // Optimistic update
        setIngredients(prev => prev.filter(i => i.name !== name));

        const { error } = await supabase
            .from('pantry')
            .delete()
            .eq('id', item.id);

        if (error) {
            // Rollback
            setIngredients(prev => [...prev, item]);
            console.error('Error removing ingredient:', error);
            toast.error('Failed to remove ingredient');
        } else {
            toast.info(`${name} removed from pantry`);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        addIngredient(inputValue);
    };

    const ingredientNames = ingredients.map(i => i.name);
    const availableSuggestions = commonSuggestions.filter(s => !ingredientNames.includes(s));

    return (
        <ProtectedRoute>
            <div className={styles.pantry}>
                <div className="page-header">
                    <h1>My Pantry 🧺</h1>
                    <p>Manage your available ingredients</p>
                </div>

                {/* Add Input */}
                <form onSubmit={handleSubmit} className={styles.addBar}>
                    <input
                        type="text"
                        className="input-field"
                        placeholder="Add an ingredient..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">Add</button>
                </form>

                {/* Current Ingredients */}
                <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>
                        Your Ingredients <span className={styles.count}>{ingredients.length}</span>
                    </h3>
                    {loading ? (
                        <div className={styles.loadingGrid}>
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className={styles.skeleton} />
                            ))}
                        </div>
                    ) : ingredients.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            No ingredients yet. Add some from below or type your own!
                        </p>
                    ) : (
                        <div className={styles.tagGrid}>
                            {ingredients.map(({ id, name }) => (
                                <IngredientTag key={id} name={name} onRemove={removeIngredient} />
                            ))}
                        </div>
                    )}
                </div>

                {/* Suggestions */}
                {availableSuggestions.length > 0 && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Common Ingredients</h3>
                        <div className={styles.tagGrid}>
                            {availableSuggestions.map((name) => (
                                <IngredientTag key={name} name={name} suggestion onAdd={addIngredient} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </ProtectedRoute>
    );
}
