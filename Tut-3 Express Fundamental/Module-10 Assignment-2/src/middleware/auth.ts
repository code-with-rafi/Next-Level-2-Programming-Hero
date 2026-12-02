import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config";
import { pool } from "../db";
import type { Role } from "../types";
import AppError from "../utils/AppError";


const auth = (...roles : Role[])=>{
    return async (req:Request, res:Response, next:NextFunction)=>{
            try {
                // check if the token exits
                const token = req.headers.authorization;
                if(!token){
                    return AppError(res,{
                        statuscode:401,
                        success : false,
                        message : "Unauthorized Access"
                    });
                }
                const decode = jwt.verify(token as string, config.jwt_secret) as JwtPayload;
                // console.log(decode);
                const user = await pool.query(`
                        SELECT * FROM users WHERE email = $1 
                    `,[decode.email]);
                // console.log(user.rows[0]);
                if(user.rowCount === 0){
                    return AppError(res,{
                        statuscode:404,
                        success : false,
                        message : "User Not Found"
                    });
                }
                console.log(roles);
                if(roles.length && !roles.includes(user.rows[0].role)){
                    return AppError(res,{
                        statuscode:401,
                        success : false,
                        message : "Unauthorized Access"
                    });
                }
                // console.log(req);    // req : {body: ""} 
                req.user = decode       
                // console.log(req);    // req : {body: "", user : ""}
                next();
            } catch (error) {
                next(error);
            }
        }
}
 

export default auth;