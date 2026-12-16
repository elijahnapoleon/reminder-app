import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import pool from '../config/database.js'

const router = express.Router();

router.use(bodyParser.json());
router.use(cors());

router.get("/users",async (req,res)=>{
    try{
        const result = await pool.query(
            `SELECT * FROM users`
        );

        res.status(201).json(result.rows);
    } catch{
        console.error(error);
        res.status(500).json({error: "Failed to retrieve list of users"});
    }
});

router.post("/users", async (req,res) => {
    try {
            let {email,github_username,leetcode_username} = req.body;

            email = email?.toString().trim() || null;
            github_username = github_username?.toString().trim() || null;
            leetcode_username = leetcode_username?.toString().trim() || null;

            if(email === null || (github_username === null && leetcode_username === null)){
                res.status(400).json({error: "Invalid input"})
                return;
            }

            const result = await pool.query(
                `INSERT INTO users (email, github_username, leetcode_username) 
                VALUES ($1, $2, $3)
                ON CONFLICT DO NOTHING
                RETURNING *`,
                [email, github_username, leetcode_username]
            );

            res.status(201).json(result.rows[0]);
    } catch(err){
        console.error(err);
        if(err.code === "23505"){
            res.status(409).json({error: "Email already exists"});
        }
        else{
            res.status(500).json({error: "Failed to create user"});
        }
    }
});


export {router};