import { NextResponse } from 'next/server';

// This route is called internally when a user logs a meal.
// It sends calorie data to a Make.com webhook for alerts
// (e.g., "You've reached 80% of your calorie goal!")

export async function POST(request) {
    try {
        const webhookUrl = process.env.MAKE_CALORIE_ALERT_WEBHOOK;

        if (!webhookUrl || webhookUrl === 'your-make-com-calorie-alert-webhook-url') {
            // Silently skip if webhook not configured
            return NextResponse.json({ skipped: true, message: 'Webhook not configured' });
        }

        const { email, name, mealName, calories, totalToday, calorieGoal } = await request.json();

        const percentage = Math.round((totalToday / calorieGoal) * 100);

        // Only send alert at certain thresholds
        if (percentage < 80) {
            return NextResponse.json({ skipped: true, message: 'Below alert threshold' });
        }

        const alertType = percentage >= 100 ? 'exceeded' : 'approaching';

        const payload = {
            email,
            name: name || 'Chef',
            mealName,
            calories,
            totalToday,
            calorieGoal,
            percentage,
            alertType,
            message: percentage >= 100
                ? `⚠️ ${name} has exceeded their daily calorie goal (${totalToday}/${calorieGoal} kcal)`
                : `📊 ${name} is at ${percentage}% of their daily calorie goal (${totalToday}/${calorieGoal} kcal)`,
            timestamp: new Date().toISOString(),
        };

        // Send to Make.com webhook
        await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        return NextResponse.json({ sent: true, alertType, percentage });
    } catch (error) {
        console.error('Calorie alert webhook error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
