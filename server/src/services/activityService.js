import pool from "../config/database.js";
import {fetchGithubEvents} from "./githubservices.js";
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
            )
        }
        else if(status === 'fail'){      
            await pool.query(
                `INSERT INTO sync_status (user_id, platform, last_checked_at, error_message)
                VALUES($1,$2, NOW(), $3)
                ON CONFLICT (user_id, platform)
                DO UPDATE SET last_checked_at = NOW(), error_message = $3`,
                [userId, platform_, message]
            )
        }
    } catch (err) {
            console.error("syncStatus failed", {userId, platform_, status}, err);
        }
        
}

export {saveGithubActivity};