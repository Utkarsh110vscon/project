import { MiddlewarerFncType } from "../types/authType";
import jwt, { JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv"
import { getBlackListedAccessToken } from "../models/black_list_token.model";

dotenv.config();


export const authMiddlewareCheck: MiddlewarerFncType = async (req, res, next) => {
    try {

        const authHeader = req.headers.authorization;
        if (!authHeader || !process.env.ACCESS_SECRET) {
            throw new Error("No access token found");
        }

        const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
        const blackListedToken = await getBlackListedAccessToken(token);

        if (blackListedToken.length) {
            throw new Error('Access Token is black listed');
        }

        const decode = jwt.verify(token, process.env.ACCESS_SECRET) as JwtPayload;

        req.user = decode;
        req.user.token = token;
        next();
    } catch (error) {
        console.error("Auth Middleware Error:", error);
        res.status(401).json({
            status: "rejected",
            message: "Unauthorized access!",
        });
    }
};
