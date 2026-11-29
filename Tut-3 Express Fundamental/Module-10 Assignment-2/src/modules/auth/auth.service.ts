import bcrypt from "bcryptjs";
import { pool } from "../../db";
import type { IUser } from "./auth.interface";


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
    console.log(user.rows[0]);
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

    delete user.rows[0].password;
    return { user:user.rows[0]}
}

export const authService = {
    createUserIntoDb,
    loginUserIntoDb
} 