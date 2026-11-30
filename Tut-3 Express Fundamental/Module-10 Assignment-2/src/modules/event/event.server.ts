import type { Request, Response } from "express";
import type { IEvent } from "./event.interface";
import { pool } from "../../db";


const createEventIntoDB = async(payload:IEvent)=>{
    const {title, description, category,date,location,total_seats,price} = payload;
    const result = await pool.query(`
                INSERT INTO events (title, descripti category, date, location, total_seats, price)
                VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
                [title, description, category, date, location, total_seats, price]
            );
    return result;

}

export const eventServer = {
    createEventIntoDB
}