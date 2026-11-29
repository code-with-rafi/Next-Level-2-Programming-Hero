import type { Request, Response } from "express";
import { authService } from "./auth.service";


const createUser = async (req:Request,res:Response)=>{
    try {
        const result = await authService.createUserIntoDb(req.body);
        return res.status(201).json({
            status: true,
            message: "User Created",
            data: result.rows[0]
        });
    } catch (error:any) {
        return res.status(500).json({
            status: false,
            message: error?.message,
            error : error
        });
    }
}

const loginUser = async (req:Request,res:Response)=>{
    try {
        const {email} = req.params;
        const result = await authService.loginUserIntoDb(req.body)
        return res.status(200).json({
            status: true,
            message: "User Login Successfully!!",
            data: result
        });
    } catch (error:any) {
        return res.status(500).json({
            status: false,
            message: error?.message,
            error : error
        });
    }
}

export const authController = {
    createUser,
    loginUser
}