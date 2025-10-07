import { Router } from "express";
import {
    authenticateUser,
    forgotPasswordReq,
    getNewAccessToken,
    googleAuth,
    googleAuthRedirect,
    loginUser,
    logoutUser,
    resendOtp,
    sendHelp,
    signUpUser,
    UpdatePassword,
    verifyPasswordResetMail,
    verifyUser
} from "../controllers/auth.controllers";
import { routerType } from "../types/authType";
import { authMiddlewareCheck } from "../middlewares/authMiddlewareCheck";
import redis from "../configs/redis.config";
import { authLimiter, excessTokenLimiter, forgetPasswordLimiter, reSendOtp } from "../middlewares/rateLimiters";

export const authRouter: routerType = Router();

authRouter.get("/auth", async (req, res) => {
    await redis.set('first:key', 'utkarsh kumar');
    const data = await redis.get('first:key')
    console.log(data);
    res.json({
        message: 'redis hit or miss',
        data: data
    });
})

authRouter.post("/auth/signup", authLimiter, signUpUser)
authRouter.post("/auth/verifyOtp", authLimiter, verifyUser)
authRouter.post("/auth/login", authLimiter, loginUser)
authRouter.get("/auth/accessToken", excessTokenLimiter, getNewAccessToken)
authRouter.post("/auth/logout", authMiddlewareCheck, logoutUser)
authRouter.get("/auth/check", authMiddlewareCheck, authenticateUser)
authRouter.get("/auth/google", googleAuth)
authRouter.get("/auth/google/redirect", googleAuthRedirect)
authRouter.get("/auth/resendOtp", reSendOtp, resendOtp)
// authRouter.get("/auth/needHelp", sendHelp)
authRouter.post("/auth/forgotPasswordReq", forgetPasswordLimiter, forgotPasswordReq)
authRouter.get("/auth/verifyingPasswordResetToken", forgetPasswordLimiter, verifyPasswordResetMail)
authRouter.post("/auth/updatePassword", forgetPasswordLimiter, UpdatePassword);