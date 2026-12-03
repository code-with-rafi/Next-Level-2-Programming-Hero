import bcrypt from "bcryptjs";
import { pool } from "../../db";
import type { IUser } from "./auth.interface";
import jwt, { type JwtPayload } from "jsonwebtoken"
import config from "../../config";
import AppError from "../../utils/appError";


const createUserIntoDb = async (payload:IUser)=>{
    const { name, email, password, role } = payload;
    if (!name || !email || !password || (role && !["attendee", "organizer"].includes(role))) {
        throw new AppError(400, "Validation Error");
    }
    const hashPassword = await bcrypt.hash(password, 10);
    try {
        const result = await pool.query(`
            INSERT INTO users (name, email, password, role)
            VALUES ($1, $2, $3, COALESCE($4,'attendee'))
            RETURNING id, name, email, role, created_at, updated_at`,
            [name, email, hashPassword, role]
        );
        return result.rows[0];
    } catch (error: any) {
        if (error.code === "23505") throw new AppError(409, "Email already registered");
        throw error;
    }
}

const loginUserIntoDb =async ({ email, password }: IUser) => {
    if (!email || !password) throw new AppError(400, "Validation Error");
    const result = await pool.query(`SELECT * FROM users WHERE email=$1`, [email]);
    const user = result.rows[0];
    const ok = user && (await bcrypt.compare(password, user.password));
    if (!ok) throw new AppError(401, "Invalid email or password");

    const token = jwt.sign({ 
        id: user.id, 
        role: user.role 
    }, config.jwt_secret, {
        expiresIn: config.jwt_expires_in,
    } as jwt.SignOptions);

    return {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
};



export const authService = {
    createUserIntoDb,
    loginUserIntoDb,
} 