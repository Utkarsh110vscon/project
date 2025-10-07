import { getBlackListedToken } from "../models/black_list_token.model";
import { checkIsBlackListedType } from "../types/authType";

export const checkIsBlackListed:checkIsBlackListedType = async (token) => {
    try{
        const data= await getBlackListedToken(token);
        if(data.length){
            return true;
        } 
        return false
    }catch(error){
        console.log(error);
        return false;
    }
}