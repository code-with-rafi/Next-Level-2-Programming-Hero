import type { Request, Response } from "express";
import type { IBooking } from "./booking.interface";
import { pool } from "../../db";
import AppError from "../../utils/sendResponse";


const bookingEventInDb = async(res:Response, payload:IBooking,attendee_Id: number)=>{
    const {event_id, tickets_booked} = payload ;
    const user = await pool.connect();
    try {
        await user.query("BEGIN");
        const eventResult = await user.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [event_id]
        )
        if (eventResult.rowCount === 0) {
            return AppError(res,{
                statuscode:404,
                success: false,
                message: "Event not found"
            });
        }  
        const event = eventResult.rows[0];
        if (event.organizer_id === attendee_Id){
            return AppError(res,{
                statuscode:403,
                success: false,
                message: "Organizers cannot book their own events"
            });
            
        }
        if (new Date(event.date).getTime() < Date.now()){
            return AppError(res,{
                statuscode:400,
                success: false,
                message: "Event has already passed"
            });
        }
        if (event.available_seats < tickets_booked) {
            return AppError(res,{
                statuscode:400,
                success: false,
                message: event.available_seats === 0 ? "Sold out" : `Insufficient seats. Only ${event.available_seats} available` 
            });
        }
        await user.query(
            `UPDATE events
             SET available_seats = available_seats - $1, updated_at = NOW()
             WHERE id = $2`,
            [tickets_booked, event_id]
        );

        const booking = await user.query(
            `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
             VALUES ($1, $2, $3::int, $4::numeric * $3::int, 'confirmed')
             RETURNING *`,
            [event_id, attendee_Id, tickets_booked, event.price]
        );

        await user.query("COMMIT");
        return booking.rows[0];
    } catch (error) {
        await user.query("ROLLBACK");
        throw error;               
    } finally {
        user.release();          
    }
}

const getAllBookingsFromDB = async (userId: number, role: string) => {
    const baseQuery = `
        SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
        FROM bookings b
        JOIN events e ON e.id = b.event_id
    `;

    if (role === "organizer") {
        const result = await pool.query(
            `${baseQuery} WHERE e.organizer_id = $1 ORDER BY b.created_at DESC`,
            [userId]
        );
        return result.rows;
    }

    const result = await pool.query(
        `${baseQuery} WHERE b.attendee_id = $1 ORDER BY b.created_at DESC`,
        [userId]
    );
    return result.rows;
};

const cancelEventFromDb =  async(res:Response,booking_id:string,user_id:string)=>{
    const user = await pool.connect();

    try {
        await user.query("BEGIN");
        const bookingResult = await user.query(
            `SELECT * FROM bookings WHERE id = $1 FOR UPDATE`,
            [booking_id]
        );
        if (bookingResult.rowCount === 0) {
            return AppError(res,{
                statuscode:404,
                success: false,
                message: "Booking not found" 
            });
        }
        const booking = bookingResult.rows[0];

        if (booking.attendee_id !== user_id) {
             return AppError(res,{
                statuscode:403,
                success: false,
                message: "You can cancel only your own ticket" 
            });
        }
        if (booking.status === "cancelled") {
            return AppError(res,{
                statuscode:400,
                success: false,
                message: "Booking has been already cancelledt" 
            });
        }

        await user.query(
            `UPDATE events
             SET available_seats = available_seats + $1, updated_at = NOW()
             WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
        );

        const updated = await user.query(
            `UPDATE bookings
             SET status = 'cancelled', updated_at = NOW()
             WHERE id = $1
             RETURNING *`,
            [booking_id]
        );

        await user.query("COMMIT");
        return updated.rows[0];
    } catch (error) {
        await user.query("ROLLBACK");
        throw error;
    } finally {
        user.release();
    }
}

export const bookingService = {
    bookingEventInDb,
    getAllBookingsFromDB,
    cancelEventFromDb
}