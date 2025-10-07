import pool from "../configs/db.config";
import { blackListToken, getBlackListedTokenType } from "../types/authType";

export const insertBlackListedTokenInTable:blackListToken = async(refreshToken, accessToken, time) => {
    console.log(refreshToken);
    console.log(accessToken);
    console.log(time);

    const queryText= `INSERT INTO black_listed_token (refresh_token, access_token, time_left) VALUES ($1, $2, $3)`;
    try{
        await pool.query(queryText,[refreshToken, accessToken, time]);
        console.log(`Refresh token ${refreshToken} successfully black listed.`);
        return;
    }catch(error) {
        console.log(error);
        throw error;
    }
}

export const getBlackListedToken:getBlackListedTokenType = async (refreshToken) => {
    const queryText= `SELECT refresh_token FROM black_listed_token WHERE refresh_token = $1`
    try{
        const result= await pool.query(queryText,[refreshToken]);
        return result.rows;
    }catch(error){
        console.log(error);
        throw error;
    }
}

export const getBlackListedAccessToken:getBlackListedTokenType = async (accesstoken) => {
    const queryText= `SELECT access_token FROM black_listed_token WHERE access_token = $1`
    try{
        const result= await pool.query(queryText,[accesstoken]);
        return result.rows;
    }catch(error){
        console.log(error);
        throw error;
    }
}