import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config";
import { pool } from "../db";
import type { Role } from "../types";
import AppError from "../utils/appError";


const auth = (...roles : Role[])=>{
    return async (req: Request, res: Response, next: NextFunction) => {
        const header = req.headers.authorization;
        if (!header) {
            throw new AppError(401, "Unauthorized Access");
        }
        const token = header.startsWith("Bearer ") ? header.slice(7) : header;

        let decoded: JwtPayload;

        try {
            decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;
        } catch {
            throw new AppError(401, "Invalid or expired token");
        }

        const user = await pool.query(
            `SELECT id, role FROM users WHERE id=$1`, 
            [decoded.id]
        );
        
        if (user.rowCount === 0) {
            throw new AppError(401, "Unauthorized Access");
        }

        if (roles.length && !roles.includes(user.rows[0].role)) {
            throw new AppError(403, "Forbidden");
        }
        req.user = { 
            id: user.rows[0].id, 
            role: user.rows[0].role
        };
        next();
    }
}
 

export default auth;