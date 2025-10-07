import nodemailer from "nodemailer";
import { mailFncType } from "../types/authType";

const transport = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "uk10234567@gmail.com",
        pass: "dbou yhxq tiey sqwh",
    },
});

export const sendMail: mailFncType = async (to, subject, otp) => {
    try {
        const mail = await transport.sendMail({
            from: "uk10234567@gmail.com",
            to,
            subject,
            html: `
               <div style="max-width: 600px; margin: auto; padding: 20px; font-family: Arial, sans-serif; border: 1px solid #ddd; border-radius: 10px; box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);">
                    <h1 style="text-align: center; color: #4CAF50;">Email Verification</h1>
                    <p style="font-size: 16px; color: #333;">Thank you for registering with us. Please verify your email address by using the OTP below:</p>
                    
                    <div style="text-align: center; margin: 20px 0;">
                        <span style="display: inline-block; font-size: 22px; font-weight: bold; color: #fff; background: #4CAF50; padding: 10px 20px; border-radius: 5px;">
                            ${otp}
                        </span>
                    </div>
        
                    <p style="font-size: 14px; color: #777;">If you did not register, please ignore this email.</p>
                    
                    <hr style="border: none; height: 1px; background: #ddd; margin: 20px 0;">
                    
                    <p style="text-align: center; font-size: 12px; color: #aaa;">
                        &copy; 2025 Your Company. All rights reserved.
                    </p>
                </div>`
        });
        console.log("Email sent:", mail.messageId);
    } catch (error) {
        console.error("Error sending email:", error);
    }
};


export const sendPassword: mailFncType = async (to, subject, password) => {
    try {
        const mail = await transport.sendMail({
            from: "uk10234567@gmail.com",
            to,
            subject,
            html:
                `<div style="max-width: 600px; margin: auto; padding: 20px; font-family: Arial, sans-serif; border: 1px solid #ddd; border-radius: 10px; box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);">
                    <h1 style="text-align: center; color: #4CAF50;">Your New Password</h1>
                    <p style="font-size: 16px; color: #333;">Thank you for registering with us. Your temporary password is:</p>

                    <div style="text-align: center; margin: 20px 0;">
                        <span style="display: inline-block; font-size: 22px; font-weight: bold; color: #fff; background: rgb(76, 116, 175); padding: 10px 20px; border-radius: 5px;">
                            ${password}
                        </span>
                    </div>

                    <p style="font-size: 14px; color: #777;">If you did not request a password, please ignore this email.</p>

                    <hr style="border: none; height: 1px; background: #ddd; margin: 20px 0;">

                    <p style="text-align: center; font-size: 12px; color: #aaa;">
                        &copy; 2025 Your Company. All rights reserved.
                    </p>
                </div>`
        });
        console.log("Email sent:", mail.messageId);
    } catch (error) {
        console.error("Error sending email:", error);
    }
};
// href=http://ec2-43-204-88-91.ap-south-1.compute.amazonaws.com/verifyCode/${token}
export const sendLinkForResetPassword: mailFncType = async (to, subject, token) => {
    try {
        const mail = await transport.sendMail({
            from: 'uk10234567@gmail.com',
            to: to,
            subject: subject,
            html: `
               <div style="max-width: 600px; margin: auto; padding: 20px; font-family: Arial, sans-serif; border: 1px solid #ddd; border-radius: 10px; box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);">
                    <h1 style="text-align: center; color: #4CAF50;">Email Verification</h1>
                    <p style="font-size: 16px; color: #333;">Here is your verification code:</p>

                    <div style="text-align: center; margin: 20px 0;">
                        <a href=http://localhost:5173/verifyCode/${token} style="display: inline-block; font-size: 22px; font-weight: bold; color: #fff; background: #4CAF50; padding: 10px 20px; border-radius: 5px;">
                            Link
                        </a>
                    </div>
                    
                    <hr style="border: none; height: 1px; background: #ddd; margin: 20px 0;">
                    
                    <p style="text-align: center; font-size: 12px; color: #aaa;">
                        &copy; 2025 Your Company. All rights reserved.
                    </p>
                </div>`
        });

        console.log("Mail sent to ", mail.messageId)
    }catch (error) {
        console.error("Error sending email:", error);
    }
}
