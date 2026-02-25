import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// This route can be called by a Zapier schedule trigger (e.g. daily at 8 AM)
// to remind users to log their meals. Zapier calls this endpoint, and we
// return summary data that Zapier can then forward via email/SMS/Slack.

export async function GET() {
    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey) {
            return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
        }

        const supabase = createClient(supabaseUrl, supabaseKey);

        // Get all profiles
        const { data: profiles } = await supabase
            .from('profiles')
            .select('id, email, full_name, calorie_goal');

        if (!profiles || profiles.length === 0) {
            return NextResponse.json({ message: 'No users to remind', users: [] });
        }

        // For each user, get today's calorie total
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();

        const reminders = await Promise.all(
            profiles.map(async (user) => {
                const { data: logs } = await supabase
                    .from('calorie_logs')
                    .select('calories')
                    .eq('user_id', user.id)
                    .gte('logged_at', startOfDay);

                const consumed = (logs || []).reduce((sum, l) => sum + (l.calories || 0), 0);
                const remaining = Math.max(0, (user.calorie_goal || 2000) - consumed);

                return {
                    email: user.email,
                    name: user.full_name || 'Chef',
                    caloriesConsumed: consumed,
                    caloriesRemaining: remaining,
                    calorieGoal: user.calorie_goal || 2000,
                    mealsLogged: (logs || []).length,
                };
            })
        );

        return NextResponse.json({
            message: `Daily reminder data for ${reminders.length} user(s)`,
            timestamp: new Date().toISOString(),
            users: reminders,
        });
    } catch (error) {
        console.error('Reminder webhook error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
