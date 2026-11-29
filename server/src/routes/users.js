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
            const {email,github_username,leetcode_username} = req.body;

            const result = await pool.query(
                `INSERT INTO users (email, github_username, leetcode_username) 
                VALUES ($1, $2, $3)
                RETURNING *`,
                [email, github_username, leetcode_username]
            );

            res.status(201).json(result.rows[0]);
    } catch(error){
        console.error(error);
        res.status(500).json({error: "Failed to create user"});
    }
});


export {router};