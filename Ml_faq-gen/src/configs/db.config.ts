import pg from "pg";
import dotenv from 'dotenv';

//Neon Postgres Database is Used.
dotenv.config();

const { Pool }= pg

const pool= new Pool({
    user: process.env.PG_USER,
    host: process.env.PG_HOST,
    database: process.env.PG_NAME,
    password: process.env.PG_PASSWORD,
    port: Number(process.env.DB_PORT),
    ssl: {
        rejectUnauthorized: false,
      },
})

pool.on('connect' , () => {
    console.log("Connection with Postgres Database Established!");
});

pool.on('error', () => {
    console.log("Error while connecting to the database!");
})

export default pool;