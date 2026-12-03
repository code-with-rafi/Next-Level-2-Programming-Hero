import type { Request, Response } from "express";
import type { IEvent } from "./event.interface";
import { pool } from "../../db";
import AppError from "../../utils/appError";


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

// 404 first, then 403
const getOwnedEvent = async (id: string, userId: string) => {
  const result = await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  if (result.rowCount === 0){
     throw new AppError(404, "Event not found");
  }
  if (result.rows[0].organizer_id !== userId){ 
    throw new AppError(403, "Forbidden");
  }
  return result.rows[0];
};

const updateEventInDb = async (id: string, userId: string, payload: Partial<IEvent>) => {

    await getOwnedEvent(id, userId);

    const {title, description, category, date, location, total_seats, price} = payload;
    
    let availableSeats: number | null = null;
    if (total_seats !== undefined) {
        const sold = await pool.query(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
        FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
        [id]
        );
        availableSeats = total_seats - sold.rows[0].sold;
        if (availableSeats < 0) {
        throw new AppError(400, "total_seats cannot be lower than tickets already sold");
        }
    }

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

const deleteEventFromDb = async (id: string, userId: string) => {
  await getOwnedEvent(id, userId);
  const confirmed = await pool.query(
    `SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [id]
  );
  if (confirmed.rowCount){
     throw new AppError(400, "Event has confirmed bookings and cannot be deleted");
  }
  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
};

export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromDb,
    updateEventInDb,
    deleteEventFromDb
}