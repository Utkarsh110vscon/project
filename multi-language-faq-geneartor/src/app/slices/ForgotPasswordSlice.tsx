import { createSlice } from "@reduxjs/toolkit";

const verificationState= {
    emailVerificationSession: false
}

const verificationSlice= createSlice({
    name: 'verifySession',
    initialState: verificationState,
    reducers: {
        StartVerificationSession: (state) => {
            state.emailVerificationSession= true
        },
        EndVerificationSession: (state) => {
            state.emailVerificationSession= false
        }
    }
});

export const { StartVerificationSession, EndVerificationSession }= verificationSlice.actions;
export default verificationSlice.reducer;