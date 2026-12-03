import type { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";
import AppError from "../../utils/appError";


const createUser = async (req:Request,res:Response)=>{
    const user = await authService.createUserIntoDb(req.body);
    sendResponse(res, 201, "User registered successfully", user);
    
}

const loginUser =async (req: Request, res: Response) => {
    const data = await authService.loginUserIntoDb(req.body);
    sendResponse(res, 200, "Login successful", data);
};



export const authController = {
    createUser,
    loginUser,
}