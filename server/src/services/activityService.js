import pool from "../config/database.js";
import {fetchGithubEvents} from "./githubservices.js";
import { sendReminder } from "./reminderService.js";

async function saveGithubActivity(){
    try{
        const res = await pool.query(
        `SELECT id, github_username FROM users
        WHERE github_username IS NOT NULL`
        )

        for (const user of res.rows) {
            try {
                const events = await fetchGithubEvents(user.github_username)

                for(const event of events){
                    await pool.query(
                        `INSERT INTO activities (user_id, platform, activity_type, occurred_at, external_id)
                        VALUES ($1, $2, $3, $4, $5)
                        ON CONFLICT (user_id, platform, external_id) DO NOTHING`,
                        [user.id, 'github', event.type, event.created_at,event.id]
                    )
                }

                await syncStatus(user.id, "github", "success");
            } catch(err){
                await syncStatus(user.id, "github", "fail", err.message);
            }
        }  
    } catch(err){
        console.error("Failed to retrieve list of users:", err);
    }   
}

async function syncStatus(userId, platform_,status,message = null){
    
    try{
        if(status === 'success'){
            await pool.query(
                `INSERT INTO sync_status (user_id, platform, last_checked_at, last_success_at)
                VALUES($1, $2, NOW(), NOW())
                ON CONFLICT (user_id, platform)
                DO UPDATE SET last_checked_at = NOW(), last_success_at = NOW(), error_message = null`,
                [userId, platform_]
            );
        }
        else if(status === 'fail'){      
            await pool.query(
                `INSERT INTO sync_status (user_id, platform, last_checked_at, error_message)
                VALUES($1,$2, NOW(), $3)
                ON CONFLICT (user_id, platform)
                DO UPDATE SET last_checked_at = NOW(), error_message = $3`,
                [userId, platform_, message]
            );
        }
    } catch (err) {
            console.error("syncStatus failed", {userId, platform_, status}, err);
        }
        
}

async function checkInactivity(){
    try {
        const users = await pool.query(
            `SELECT * FROM users`
        );

        for(const user of users.rows){
            try {
                const lastActivity = await pool.query(
                `SELECT occurred_at FROM activities
                WHERE user_id = $1
                ORDER BY occurred_at DESC
                LIMIT 1`,
                [user.id]
                );

                let inactivity;
                
                if(lastActivity.rows.length !== 0){
                    inactivity = Number(Math.floor((Date.now() - new Date(lastActivity.rows[0].occurred_at).getTime()) / (1000 * 60 * 60 * 24)));
                }
                else{
                    inactivity = Number(Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24)));
                }

                if(user.reminders_enabled == true && inactivity >= user.inactive_days){
                    await sendReminder({
                        id : user.id,
                        email : user.email,
                        github_username : user.github_username,
                        leetcode_username : user.leetcode_username,
                        days : inactivity
                    });
                }
            } catch (err) {
                console.error(err);
            }
        }
    } catch (err) {
        console.error("Failed to retrieve users", err);
    }
}

export {saveGithubActivity, checkInactivity};