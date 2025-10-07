import { configureStore } from "@reduxjs/toolkit";
import AuthReducer from './slices/AuthSlice';
import VerifyReducer from './slices/ForgotPasswordSlice';

const store= configureStore({
    reducer: {
        auth: AuthReducer,
        verifySession: VerifyReducer
    }
});

export default store;

export type RootState= ReturnType <typeof store.getState>;