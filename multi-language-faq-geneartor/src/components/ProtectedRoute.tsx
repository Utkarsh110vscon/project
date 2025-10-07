import { type ReactNode } from "react";
import { useAppSelector } from "../hooks/CustomHook";
import { Navigate } from "react-router-dom";

interface ProtectedRouteNode{
    children: ReactNode
}

const ProtectedRoute =({ children }:ProtectedRouteNode) => {
    const globalAuthState = useAppSelector((state) => state.auth);

    if(!globalAuthState.userSession){
        return  <Navigate to={"/login"} />
    }

    console.log(globalAuthState.userData)

    return(
        <div>
            {children}
        </div>
    );
}

export default ProtectedRoute;