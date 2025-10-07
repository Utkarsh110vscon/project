import bcrypt from 'bcrypt';
import cron from 'node-cron';
import pool from '../configs/db.config';
import { generateNewAccessTokenType, generateTokenType, hashFncType, verifySessionTokenType, verifySessiontype, verifyTokenType } from '../types/authType';
import jwt, { JwtPayload } from "jsonwebtoken";
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import { emitOtpSession } from './emitOtpSession';

dotenv.config();


export const createHash: hashFncType = async (password, saltRound) => {
    const hashedPassword = await bcrypt.hash(password, saltRound);
    return hashedPassword;
}

export const scheduleJob = async (io:Server) => {
    cron.schedule('* * * * *', async () => {
        try {
            const result = await pool.query(`DELETE FROM verify WHERE creation_time < NOW() - INTERVAL '5 minutes' RETURNING *`)
            console.error(`Cleaned up ${result.rowCount} old rows from verify table`);
            if(!result.rows.length) return;
            result.rows.forEach(row => emitOtpSession(io, row.socket_id, 'failed'))
        } catch (error) {
            console.error("Cleanup job failed:", error);
        }
    });
}

export const scheduleEmptyingBlackListedTokenTable= async() => {
    cron.schedule('* * * * *', async () => {
        try{
            const now= new Date(Date.now());
            const result= await pool.query('DELETE FROM black_listed_token WHERE time_left <= $1 RETURNING *',[now]);
            console.log(`Cleaned up ${result.rows.length} rows from black_listed_token`);
        }catch(error){
            console.log('cron job for clearing black_listed_token table failed ', error);
        }
    })
}

export const generateOtp = () => {
    let randomNUM='';
    for (let i = 0; i < 4; i++) {
        randomNUM =  randomNUM + Math.floor(Math.random() * 9)
    }
    return randomNUM;
};


export const generateToken: generateTokenType = (email) => {
    const ACCESS_SECRET = process.env.ACCESS_SECRET;
    const REFRESH_SECRET = process.env.REFRESH_SECRET;

    const ACCESS_EXPIRY = "5m";
    const REFRESH_EXPIRY = "10m";

    let accessToken;
    let refreshToken;

    if (ACCESS_SECRET && REFRESH_SECRET) {
        accessToken = jwt.sign({ userEmail: email }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRY })
        refreshToken = jwt.sign({ userEmail: email }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRY })
    }

    return { refreshToken, accessToken };
}

export const verfiyToken : verifyTokenType = (refreshToken) => {
    const REFRESH_SECRET = process.env.REFRESH_SECRET;

    try{
        if (REFRESH_SECRET) {
            const decoded = jwt.verify(refreshToken, REFRESH_SECRET) as JwtPayload;
            return decoded;
        }else{
            throw new Error('Refresh Secret is not found')
        }
    }catch(error){
        console.log(error);
        return;
    }
}

export const verifySessionToken: verifySessionTokenType = (token) => {
    const verifySecret= process.env.VERIFY_SECRET
    try{
        if(!verifySecret){
            throw Error('Verify Secret is Undefined.')
        }
        const user= jwt.verify(token, verifySecret) as JwtPayload
        return user;
    }catch(error){
        console.log(error);
        return;
    }
}

export const issueVerifySessionToken : verifySessiontype= (userMail) => {
    const verifySecret= process.env.VERIFY_SECRET
    try{
        if(!verifySecret){
            throw Error('Verify Secret is Undefined.')
        }
        const token= jwt.sign({mail: userMail}, verifySecret, { expiresIn: '10m' } );
        return token
    }catch(error){
        console.log(error);
        return;
    }
}

export const generateNewAccessToken: generateNewAccessTokenType = (email, id) => {
    const ACCESS_SECRET = process.env.ACCESS_SECRET;
    const ACCESS_EXPIRY = "10m";
    let accessToken;

    if (ACCESS_SECRET) {
        accessToken = jwt.sign({ userId: id, userEmail: email }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRY })
    }

    return accessToken;
}


export function generateRandomSessionId() {
    return Math.random().toString(36).substr(2, 9);
}

export const getRefreshTokenExpiry= (cookie: string) => {
    const user= jwt.decode(cookie) as JwtPayload
    return user;
}