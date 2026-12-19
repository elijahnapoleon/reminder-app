import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import {router as userRouter} from "./routes/users.js";
import pool from "./config/database.js";
import { reminders } from "./jobs/reminderJob.js";
import { checkInactivity } from "./services/activityService.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());

app.use(cors("http://localhost:5173"));

app.use(express.json({limit: "10kb"}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: {error: "Too many requests. Try again later."}
});

app.use("/api", limiter);

app.use("/api", userRouter)

app.get("/api/health", (req,res) => {
    res.json({status : "ok"});
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

pool.query("SELECT NOW()")
  .then(res => {
    console.log("Database connected:", res.rows[0]);
  })
  .catch(err => {
    console.log("Database connection failed:", err)
  });

checkInactivity();
