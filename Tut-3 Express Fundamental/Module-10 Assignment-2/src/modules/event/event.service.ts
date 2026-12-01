import type { Request, Response } from "express";
import type { IEvent } from "./event.interface";
import { pool } from "../../db";


const createEventIntoDB = async(payload:IEvent, organizer_id : number)=>{
    const {title, description, category,date,location,total_seats,price} = payload;
    const result = await pool.query(`
                INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
                VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8) RETURNING *`,
                [title, description, category, date, location, total_seats, price, organizer_id]
            );
    return result;

}

const getAllEventsFromDB = async()=>{
    const result = await pool.query(`
            SELECT * FROM events`,
        );
    return result;
}

const getSingleEventFromDb = async(id:string)=>{
    const result = await pool.query(`
            SELECT
            e.*,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
            FROM events e
            JOIN users u ON u.id = e.organizer_id
            WHERE e.id = $1`,
            [id]
        );
    return result;
}

const updateEventInDb = async(payload : Partial<IEvent>,id:string)=>{
    const {title, description, category, date, location, total_seats, price} = payload;
    const result = await pool.query(
        `UPDATE events SET
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            category = COALESCE($3, category),
            date = COALESCE($4, date),
            location = COALESCE($5, location),
            total_seats = COALESCE($6, total_seats),
            available_seats = COALESCE($6, available_seats),
            price = COALESCE($7, price),
            updated_at = NOW()
        WHERE id = $8
        RETURNING *`,
        [title ?? null, description ?? null, category ?? null, date ?? null, location ?? null, total_seats ?? null, price ?? null, id]
    );
    return result;
}

const deleteEventFromDb = async(id:string)=>{
    const result = await pool.query(
            `DELETE FROM events WHERE id = $1`,
            [id]
        );
    return result;
}

export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromDb,
    updateEventInDb,
    deleteEventFromDb
}