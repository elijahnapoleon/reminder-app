import { sendEmail } from "./emailService.js";
import pool from "../config/database.js"; 

async function sendReminder(user) {
    try {
        const reminderPeriod = await pool.query(
            `SELECT sent_at FROM notifications
            WHERE user_id = $1`,
            [user.id]
        );
        
        if(reminderPeriod.rows.length === 0 || Number(Math.floor(((Date.now() - new Date(reminderPeriod.rows[0].sent_at).getTime()) / (1000 * 60 * 60 * 24)))) >= 3){
            await syncNotifications(user.id, "pending");

            if(user.github_username !== null && user.leetcode_username !== null){
                await sendEmail({
                    sender : "onboarding@resend.dev",
                    recipient : user.email,
                    subject : "Reminder to become active on Github or LeetCode",
                    message : `<p>
                        Hey! Just a quick reminder to get back to coding<br>
                        You have been inactive for ${user.days} days.
                    </p>`
                });
            }
            else if(user.github_username !== null){
                await sendEmail({
                    sender : "onboarding@resend.dev",
                    recipient : user.email,
                    subject : "Reminder to become active on Github",
                    message : `<p>
                        Hey! Just a quick reminder to get back to coding<br>
                        You have been inactive for ${user.days} days.
                    </p>`
                });
            }
            else{
                await sendEmail({
                    sender : "onboarding@resend.dev",
                    recipient : user.email,
                    subject : "Reminder to become active on LeetCode",
                    message : `<p>
                        Hey! Just a quick reminder to get back to coding<br>
                        You have been inactive for ${user.days} days.
                    </p>`
                });
            }

            await syncNotifications(user.id, "sent");
        }
    } catch (err) {
        await syncNotifications(user.id, "failed");
        console.error("Failed to retrieve inactive users", err);
    }
}

async function syncNotifications(userId, status){
    try { 
        await pool.query(
            `INSERT INTO notifications (user_id, reminder_type, sent_at, status)
            VALUES ($1, $2, NOW(), $3)
            ON CONFLICT (user_id)
            DO UPDATE SET sent_at = NOW(), status = $3`,
            [userId, "email", status]
        );     
    } catch (err) {
        console.error("Failed to update notifications", err);
    }
}

export {sendReminder};