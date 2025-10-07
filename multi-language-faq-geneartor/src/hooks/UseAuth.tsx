import { useEffect, useState } from "react";
import API from "../service/ApiService";
import { AuthenticateUserSession, HydrateUserData } from "../app/slices/AuthSlice";
import { useDispatch } from "react-redux";
import { useAppSelector } from "./CustomHook";

export const useAuth = () => {
    const dispatch = useDispatch();
    const auth = useAppSelector(state => state.auth.userSession)
    const [authLoading, setAuthLoading] = useState(true);
    const [splash, setSplash] = useState(true);

    const checkAuth = async () => {
        try {
            const res = await API.get('/api/auth/check');
            console.log(res)
            dispatch(AuthenticateUserSession())
            dispatch(HydrateUserData(res.data.userData))
        } catch (error) {
            console.log('error in home page mount',error);
        } finally {
            setSplash
            setTimeout(() => setAuthLoading(false), 1000);
        }
    }

    useEffect(() => {
        checkAuth();
    }, [auth]);

    return { authLoading, splash };
}