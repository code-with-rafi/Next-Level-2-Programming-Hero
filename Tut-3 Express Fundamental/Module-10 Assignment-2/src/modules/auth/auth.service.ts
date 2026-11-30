import bcrypt from "bcryptjs";
import { pool } from "../../db";
import type { IUser } from "./auth.interface";
import jwt, { type JwtPayload } from "jsonwebtoken"
import config from "../../config";


const createUserIntoDb = async (payload:IUser)=>{
    const {name, email, password, role} = payload;
    const hashPassword = await bcrypt.hash(password,10);
    const result = await pool.query(`
                INSERT INTO users (name, email, password, role)
                VALUES ($1, $2, $3, COALESCE($4,'attendee')) RETURNING *`,
                [name, email,hashPassword, role]
            );
    delete result.rows[0].password;
    return result;
}

const loginUserIntoDb = async(payload:IUser)=>{
    // check if the user is exists
    // check the password is correct
    // check user status
    // if pass all generate JWT token
    const {email, password} = payload;
    const user = await pool.query(`
            SELECT * FROM users WHERE email=$1`,
            [email]
        );
    // console.log(user.rows[0]);
    if(user.rowCount === 0){
        throw new Error("User not exixts in db");
    } 
    const matchPassword = await bcrypt.compare(password, user.rows[0].password);
    if(!matchPassword){
        throw new Error("Password not matched");
    }

    const jwtPayload = {
        id : user.rows[0].id,
        name : user.rows[0].name,
        email : user.rows[0].email,
        role : user.rows[0].role
    }

    const accessToken = jwt.sign(
        jwtPayload, 
        config.jwt_secret,
        {expiresIn : "1h"}
    );

    const refreshToken = jwt.sign(
        jwtPayload, 
        config.refresh_secret,
        {expiresIn : "7d"}
    );

    delete user.rows[0].password;
    return { accessToken, refreshToken,user:user.rows[0]}
}

const generateAccessToken = async(token:string)=>{
    if(!token){
        throw new Error("Unauthorized Access");
    }
    const decode = jwt.verify(token as string, config.refresh_secret) as JwtPayload;
    const user = await pool.query (`
        SELECT * FROM users WHERE email=$1`,[decode.email]
    );
    if(user.rowCount === 0){
        throw new Error("User not found");
    }

    const jwtPayload = {
        id : user.rows[0].id,
        name : user.rows[0].name,
        email : user.rows[0].email,
        role : user.rows[0].role
    }
    
    const accessToken = jwt.sign(
        jwtPayload, 
        config.jwt_secret,
        {expiresIn : "1h"}
    );
    return {accessToken};
}


export const authService = {
    createUserIntoDb,
    loginUserIntoDb,
    generateAccessToken
} 