import cron from "node-cron";
import { saveGithubActivity, checkInactivity } from "../services/activityService.js";

const reminders = cron.schedule('0 0 * * 0', async () => {
    console.log("Sending emails...");
    await saveGithubActivity();
    await checkInactivity();
}, {
    noOverlap : true
});

export {reminders};