import { google } from 'googleapis';
import dotenv from 'dotenv';

dotenv.config();

export const oauth2Client= new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    "http://ec2-43-204-88-91.ap-south-1.compute.amazonaws.com/auth-api/api/auth/google/redirect"
);

export const scopes= ['profile', 'email'];
