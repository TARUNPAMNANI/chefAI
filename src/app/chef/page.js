'use client';

import { useState, useRef, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import ChatMessage from '@/components/ChatMessage';
import { Send, Loader2 } from 'lucide-react';
import styles from './chef.module.css';

const quickChips = [
    'What can I make?',
    'Healthy dinner ideas',
    'Low calorie options',
    'High protein meals',
    'Quick 15-min recipes',
];

export default function ChefPage() {
    const { user } = useAuth();
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: "Hey there! 👨‍🍳 I'm your Digital Chef — your personal AI kitchen assistant. I know what's in your pantry, so just ask me what to cook, and I'll whip up some ideas! Try clicking one of the chips below or type your own question.",
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [ingredients, setIngredients] = useState([]);
    const messagesEndRef = useRef(null);

    // Fetch pantry ingredients
    useEffect(() => {
        if (!user || !supabase) return;
        const fetchPantry = async () => {
            const { data } = await supabase
                .from('pantry')
                .select('ingredient')
                .eq('user_id', user.id);
            if (data) {
                setIngredients(data.map(d => d.ingredient));
            }
        };
        fetchPantry();
    }, [user]);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (text) => {
        if (!text.trim() || loading) return;

        const userMessage = { role: 'user', content: text.trim() };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text.trim(),
                    ingredients,
                    history: messages.filter(m => m.role !== 'system').slice(-10), // Last 10 messages for context
                }),
            });

            const data = await response.json();

            if (data.error) {
                setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ ${data.error}` }]);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Something went wrong. Please try again.' }]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        sendMessage(input);
    };

    return (
        <ProtectedRoute>
            <div className={styles.chef}>
                <div className="page-header">
                    <h1>AI Chef 👨‍🍳</h1>
                    <p>
                        Your personal kitchen assistant
                        {ingredients.length > 0 && (
                            <span style={{ color: 'var(--gold)', marginLeft: 8 }}>
                                • {ingredients.length} ingredients in pantry
                            </span>
                        )}
                    </p>
                </div>

                <div className="chat-container">
                    {/* Quick Chips */}
                    <div className="chat-chips">
                        {quickChips.map((chip) => (
                            <button
                                key={chip}
                                className="chat-chip"
                                onClick={() => sendMessage(chip)}
                                disabled={loading}
                            >
                                {chip}
                            </button>
                        ))}
                    </div>

                    {/* Messages */}
                    <div className="chat-messages">
                        {messages.map((msg, i) => (
                            <ChatMessage key={i} role={msg.role} content={msg.content} />
                        ))}
                        {loading && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', color: 'var(--text-muted)' }}>
                                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                <span>Chef is thinking...</span>
                                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <form onSubmit={handleSubmit} className="chat-input-bar">
                        <input
                            type="text"
                            placeholder="Ask me anything about cooking..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading || !input.trim()}
                            style={{ padding: '10px 16px' }}
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            </div>
        </ProtectedRoute>
    );
}
