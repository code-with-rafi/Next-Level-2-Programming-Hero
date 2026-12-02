import type { Request, Response } from "express";
import { authService } from "./auth.service";
import AppError from "../../utils/AppError";


const createUser = async (req:Request,res:Response)=>{
    try {
        const result = await authService.createUserIntoDb(req.body);
        return AppError(res, {
            statuscode: 200,
            success: true,
            message: "User Created Successfully",
            data: result.rows[0]
        });
    } catch (error:any) {
        return AppError(res,{
            statuscode:500,
            success: false,
            message: error?.message,
            error : error
        });
    }
}

const loginUser = async (req:Request,res:Response)=>{
    try {
        const result = await authService.loginUserIntoDb(req.body);
        const {refreshToken} = result;
        res.cookie("refreshToken",refreshToken,{
            secure : false,
            httpOnly : true,
            sameSite : "lax",
            path : "/",
            domain : "localhost",
            // maxAge :
        });
        return AppError(res, {
            statuscode: 200,
            success: true,
            message: "User Logged In Successfully",
            data: result
        });
    } catch (error:any) {
        return AppError(res,{
            statuscode:500,
            success: false,
            message: error?.message,
            error : error
        });   
    }
}

const generateToken = async(req:Request, res:Response)=>{
    try {
        // console.log(req.cookies.refreshToken);
        const result = await authService.generateAccessToken(req.cookies.refreshToken);
        return AppError(res, {
            statuscode: 200,
            success: true,
            message: "Refresh Token Generated Successfully!!",
            data: result
        });
    } catch (error:any) {
         return  AppError(res,{
            statuscode:500,
            success: false,
            message: error?.message,
            error : error
        });  
    }
}

export const authController = {
    createUser,
    loginUser,
    generateToken
}