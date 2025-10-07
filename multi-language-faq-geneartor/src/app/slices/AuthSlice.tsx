import { createSlice } from "@reduxjs/toolkit";

const AuthState: {
    userSession: boolean,
    otpSession: boolean,
    userData: any
} = {
    userSession: false,
    otpSession: false,
    userData: {}
}

const AuthSlice = createSlice({
    name: 'auth',
    initialState: AuthState,
    reducers: {
        AuthenticateUserSession: (state) => {
            state.userSession = true
        },
        HydrateUserData: (state, action) => {
            state.userData = action.payload
        },
        UnauthenticateUserSession: (state) => {
            state.userSession = false,
                state.userData = {}
        },
        AuthenticateOtpSession: (state) => {
            state.otpSession = true
        },
        UnauthenticateOtpSession: (state) => {
            state.otpSession = false
        }
    }
});

export default AuthSlice.reducer
export const { AuthenticateUserSession, UnauthenticateUserSession, AuthenticateOtpSession, UnauthenticateOtpSession, HydrateUserData } = AuthSlice.actions