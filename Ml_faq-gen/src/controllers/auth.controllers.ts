import {
    deleteUserInVerifyTable,
    getUserId,
    insertUserData,
    insertUserDataInVerifyTable,
    searchExistingUser,
    searchExistingUserInVerifyTable,
    updateOtpInVerifyTable,
    updateUserPassword
} from "../models/user_verify.model";

import {
    createHash,
    generateNewAccessToken,
    generateOtp,
    generateRandomSessionId,
    generateToken,
    getRefreshTokenExpiry,
    issueVerifySessionToken,
    verfiyToken,
    verifySessionToken
} from "../utils/helperFunc";

import { google } from "googleapis";
import { sendLinkForResetPassword, sendMail, sendPassword } from "../configs/nodemailer.config";
import { oauth2Client, scopes } from "../configs/oauth2Client.config";
import { ControllerFncType } from "../types/authType";
import bcrypt from 'bcrypt';
import { emitOtpSession } from "../utils/emitOtpSession";
import pool from "../configs/db.config";
import { insertBlackListedTokenInTable } from "../models/black_list_token.model";
import { checkIsBlackListed } from "../utils/checkBlackListed";
import path from "path";
import redis from "../configs/redis.config";

export const signUpUser: ControllerFncType = async (req, res) => {

    const io = req.io
    try {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {

            res.status(400).json({
                status: 'rejected',
                message: 'Oops! It looks like some information is missing. Please make sure to fill in all the required fields to create your account.'
            });
            return;
        }

        const value = await searchExistingUser(email);

        if (value.length) {
            res.status(409).json({
                status: 'rejected',
                message: 'It seems like an account with this email already exists. Please try logging in or using a different email address.'
            })
            return
        }

        const hashedPassword = await createHash(password, 12);

        const otp = generateOtp();
        const otpSessionId = generateRandomSessionId();

        await insertUserDataInVerifyTable(email, fullName, hashedPassword, undefined, otp, otpSessionId);

        await sendMail(email, 'Verify Your Email Address', otp);

        res.status(201).json({
            status: 'accepted',
            message: 'Great news! Your account has been created. We\'ve sent a one-time password (OTP) to your email. Please enter it to verify your account.',
            otpSessionId: otpSessionId
        });

        return;
    } catch (error) {
        console.log(error)

        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server. Please give it another try in a moment.'
        });
    }
}

export const verifyUser: ControllerFncType = async (req, res) => {
    const clientOtp = req.body.clientOtp;
    const client = await pool.connect();
    console.log('clientOtp', clientOtp);
    try {

        if (!req.io) return;

        if (!clientOtp) {
            res.status(400).json({
                status: 'rejected',
                message: 'Oops! The OTP field cannot be empty. Please enter the verification code you received.'
            })
            return;
        }

        await client.query('BEGIN');

        const existingUser = await searchExistingUserInVerifyTable(clientOtp, undefined, client);

        if (!existingUser.length) {
            await client.query('ROLLBACK');

            res.status(403).json({
                status: 'rejected',
                message: "Hmm, that OTP doesn't seem right. Please double-check the code or request a new one if it has expired.",
            })
            return
        }

        await insertUserData(existingUser[0].unverified_email, existingUser[0].unverified_fullname, existingUser[0].unverified_password, client)
        const deletedUser = await deleteUserInVerifyTable(existingUser[0].unverified_fullname, client)

        console.log(deletedUser[0]);
        emitOtpSession(req.io, deletedUser[0].socket_id, 'success')

        await client.query('COMMIT');

        res.status(201).json({
            status: 'accepted',
            message: 'Success! Your email has been verified. You can now log in and enjoy your account.'
        });

        return;
    } catch (error) {
        console.log(error);
        await client.query('ROLLBACK');

        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server. Please give it another try in a moment.'
        });
    } finally {
        client.release();
    }
}

export const loginUser: ControllerFncType = async (req, res) => {
    const { email, password } = req.body;

    try {
        const existingUser = await searchExistingUser(email);

        if (!existingUser.length) {
            res.status(401).json({
                status: 'rejected',
                message: "The email or password you entered is incorrect. Please double-check your credentials and try again."
            })
            return;
        }

        const isPasswordCorrect = await bcrypt.compare(password, existingUser[0].password);

        if (!isPasswordCorrect) {
            res.status(401).json({
                status: 'rejected',
                message: "The email or password you entered is incorrect. Please double-check your credentials and try again."
            })
            return;
        }

        const token = generateToken(existingUser[0].email)

        if (!token.accessToken || !token.refreshToken) {
            throw new Error('Token generation failed. Please try logging in again.')
        }

        res.cookie('refreshToken', token.refreshToken, {
            httpOnly: true,
            secure: false,
            // maxAge: 7 * 24 * 60 * 60 * 1000
            maxAge: 60 * 60 * 1000
        })

        res.status(200).json({
            status: 'accepted',
            message: 'Welcome back! You have successfully logged in.',
            accessToken: token.accessToken
        });

        return;

    } catch (error) {
        console.log(error);

        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server. Please give it another try in a moment.'
        });
    }

}

export const getNewAccessToken: ControllerFncType = async (req, res) => {
    const refreshToken = req.cookies.refreshToken

    if (!refreshToken) {
        res.status(498).json({
            status: 'rejected',
            message: 'Your session has expired. Please log in again.'
        })
        return;
    }

    const decode = verfiyToken(refreshToken);

    const isBlackListed = await checkIsBlackListed(refreshToken);

    if (isBlackListed) {
        res.status(498).json({
            status: 'rejected',
            message: 'Your session has expired or is invalid. Please log in again.'
        });
        return;
    }

    if (!decode) {
        res.status(498).json({
            status: 'rejected',
            message: 'Authentication failed. Please log in again.'
        });
        return;
    }

    const newAccessToken = generateNewAccessToken(decode?.userEmail, decode?.userId)

    if (!newAccessToken) {
        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server. Please give it another try in a moment.'
        });
        return;
    }

    res.status(200).json({
        status: 'accepted',
        message: 'Great! Your session has been refreshed. You can now continue securely.',
        newAccessToken: newAccessToken
    });

}

export const logoutUser: ControllerFncType = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken
        const accessToken = req?.user?.token
        const user = getRefreshTokenExpiry(refreshToken)

        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: false
        })

        const currentTime = Math.floor(Date.now() / 1000);
        const leftTime = user?.exp || currentTime;

        const expiryTime = new Date(Date.now() + ((leftTime - currentTime) * 1000));

        console.log(refreshToken, accessToken, expiryTime);
        await insertBlackListedTokenInTable(refreshToken, accessToken, expiryTime);

        res.status(200).json({
            status: 'accepted',
            message: 'You have been successfully logged out. We hope to see you again soon!'
        })
        return;
    } catch (error) {
        console.log(error);

        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server. Please give it another try in a moment.'
        });
    }
}

export const authenticateUser: ControllerFncType = async (req, res) => {
    console.log('------------------------------->', req.user);
    try {
        if (!req.user?.userEmail) {
            res.status(409).json({
                status: 'rejected',
                message: 'Unauthorized access. Please log in to view this content.'
            });
            return;
        }
        const result = await getUserId(req.user.userEmail)
        // console.log(value);
        res.status(200).json({
            status: 'success',
            message: 'Authentication successful! Welcome to your dashboard.',
            userData: result[0]
        });
    } catch (error) {
        console.log('Error in authneticating:-', error)
        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server. Please give it another try in a moment.'
        });
    }
}

export const googleAuth: ControllerFncType = (req, res) => {
    const url = oauth2Client.generateAuthUrl({
        prompt: 'consent',
        scope: scopes
    })

    res.redirect(url);
}

export const googleAuthRedirect: ControllerFncType = async (req, res) => {
    try {
        if (!req.query.code) {
            res.status(400).json({
                status: 'rejected',
                message: 'Google authentication failed: No authorization code received. Please try again.'
            })
            return;
        }

        const code = req.query.code as string

        const Credential = await oauth2Client.getToken(code);

        oauth2Client.setCredentials(Credential.tokens);

        const oauth = google.oauth2({
            auth: oauth2Client,
            version: 'v2'
        });

        const { data } = await oauth.userinfo.get();

        if (!data.email || !data.name) {
            throw new Error("Google did not provide enough information for authentication. Please try again.");
        }

        const user = await searchExistingUser(data.email)

        if (!user.length) {
            const temporaryPassword = `${data.email}/${data.name}/${new Date().getFullYear()}`
            await insertUserData(data.email, data.name, temporaryPassword);
            console.log(data.email);
            sendPassword(data.email, 'Your New Password', temporaryPassword);
        }

        const localTokens = generateToken(data.email);

        res.cookie('refreshToken', localTokens.refreshToken, {
            httpOnly: true,
            maxAge: 60 * 60 * 1000,
            secure: false
        });

        res.send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Authentication</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        max-width: 600px;
                        margin: 50px auto;
                        padding: 20px;
                        background-color: #f5f5f5;
                    }
                    .container {
                        background: white;
                        padding: 30px;
                        border-radius: 8px;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    }
                    h1 {
                        color: #333;
                        text-align: center;
                    }
                    .message {
                        text-align: center;
                        color: #666;
                        margin: 20px 0;
                    }
                    .home-link {
                        display: inline-block;
                        margin-top: 20px;
                        padding: 10px 20px;
                        background: #4CAF50;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                        transition: background 0.3s ease;
                    }
                    .home-link:hover {
                        background: #45a049;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>Authentication</h1>
                    <div class="message">
                        <p>Your Google account has been successfully linked!</p>
                        <p>You can now proceed to the application.</p>
                        <a class="home-link" href="http://ec2-43-204-88-91.ap-south-1.compute.amazonaws.com">
                            Go to Home Page
                        </a>
                    </div>
                </div>
            </body>
            </html>
        `);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened during Google authentication. Please give it another try in a moment.'
        });
    }
}

export const resendOtp: ControllerFncType = async (req, res) => {

    if (!req.query.fullName || !req.query.email) {
        res.status(400).json({
            status: 'rejected',
            message: "We can't resend the OTP without your full name and email. Please ensure both are provided."
        })
        return
    }

    const name = String(req.query.fullName);
    const email = String(req.query.email);
    try {

        const unverifiedUser = await searchExistingUserInVerifyTable(undefined, name)

        if (!unverifiedUser.length) {
            res.status(404).json({
                status: 'rejected',
                message: "It looks like there's no unverified account associated with this name. Please ensure you've registered or try signing up again."
            })
            return
        }

        const otp = generateOtp();

        await updateOtpInVerifyTable(otp, unverifiedUser[0].otp)

        await sendMail(email, 'Your New OTP for Secure Email Verification', otp)

        res.status(200).json({
            status: 'accepted',
            message: 'A new OTP has been sent to your email. Please check your inbox and spam folder.'
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server while resending the OTP. Please try again in a moment.'
        });
    }

}

export const sendHelp: ControllerFncType = (req, res) => {
    req.io?.emit('valueMessage', 'my message');

    res.json({
        message: 'hello'
    })
}
//     const data= await redis.get('first:key')
export const forgotPasswordReq: ControllerFncType = async (req, res) => {
    try {
        const email = req.body.email;

        const ExistingUser = await searchExistingUser(email);
        if (!ExistingUser.length) {
            res.status(200).json({
                status: 'accepted',
                message: 'If an account with this email exists, a password reset link has been sent to your inbox. Please check your email and spam folder.'
            })
            return;
        }

        const token = issueVerifySessionToken(email);
        if (!token) {
            throw new Error('There was an issue generating your verification token. Please try again.');
        }

        await redis.set(`PasswordResetEmail:${token}`, email, 'EX', 300);
        console.log(`PasswordResetEmail:${token}`)

        await sendLinkForResetPassword(email, 'Use This Code to Verify Your Email for Password Reset', token)

        res.status(200).json({
            status: 'accepted',
            message: 'A verification link has been sent to your email. Please check your inbox to continue.',
        });
    } catch (error) {
        console.log('Error in sending otp', error);
        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server while processing your request. Please give it another try in a moment.'
        });
    }
}

export const verifyPasswordResetMail: ControllerFncType = async (req, res) => {
    try {
        const token = req.query.token as string;
        console.log('token route.....', token);
        if (!token) {
            res.status(400).json({
                status: 'rejected',
                message: 'Oops! A verification token is required to reset your password. Please use the link from your email.'
            });
            return;
        }

        const isValid = verifySessionToken(token);

        if (!isValid) {
            res.status(400).json({
                status: 'rejected',
                message: 'It looks like your password reset link is invalid or has expired. Please request a new one.'
            });
            return;
        }

        res.status(200).json({
            status: 'accepted',
            message: 'Success! Your email has been verified. You can now set your new password.'
        });

    } catch (error) {
        console.log('Error in verifying session', error);
        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server during verification. Please give it another try in a moment.'
        })
    }
}

export const UpdatePassword: ControllerFncType = async (req, res) => {
    const token = req.query.token as string;
    try {
        const password = req.body.password;
        if (!password) {
            res.status(400).json({
                status: 'rejected',
                message: 'A new password is required to update your account. Please enter your desired password.'
            });
            return;
        }
        const hashedPassword = await createHash(password, 12);
        const email = await redis.get(`PasswordResetEmail:${token}`);
        console.log(token);
        console.log(`PasswordResetEmail:${token}`)
        console.log(email);
        if (!email) {
            res.status(400).json({
                status: 'rejected',
                message: 'The email associated with this password reset request could not be found. Please try the reset process again.'
            });
            return;
        }
        await updateUserPassword(hashedPassword, email);
        res.status(201).json({
            status: 'accepted',
            message: 'Success! Your password has been updated. You can now log in with your new password.'
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            status: 'rejected',
            message: 'Uh oh! Something unexpected happened on our server while updating your password. Please give it another try in a moment.'
        })
    } finally {
        // await redis.del(`PasswordResetEmail:${token}`);
    }
}
