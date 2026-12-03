import type { Request, Response } from "express";
import type { IBooking } from "./booking.interface";
import { pool } from "../../db";
import AppError from "../../utils/appError";


const withTransaction = async <T>(fn: (client: any) => Promise<T>): Promise<T> => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await fn(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


const bookingEventInDb = async (payload: IBooking, userId: number) => {
    const { event_id, tickets_booked } = payload;

    return withTransaction(async (client) => {
        // 1. event exists?
        const eventRes = await client.query(`SELECT * FROM events WHERE id = $1 FOR UPDATE`, [event_id]);
        if (eventRes.rowCount === 0) throw new AppError(404, "Event not found");
        const event = eventRes.rows[0];

        // 2. organizer cannot book own event
        if (event.organizer_id === userId) {
            throw new AppError(403, "Organizers cannot book tickets for their own events");
        }
        // 3. event already passed
        if (new Date(event.date) <= new Date()) {
            throw new AppError(400, "Cannot book an event that has already passed");
        }
        // 4. enough seats?
        if (event.available_seats < tickets_booked) {
            throw new AppError(400, "Insufficient available seats for this event");
        }

        // 5 + 6. decrement seats, insert booking (total_price = price * tickets)
        await client.query(
            `UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2`,
            [tickets_booked, event_id]
        );
        const booking = await client.query(
            `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
             VALUES ($1, $2, $3::int, ROUND($4::numeric * $3::int, 2))
             RETURNING *`,
            [event_id, userId, tickets_booked, event.price]
        );
        return booking;
    });
};

const getAllBookingsFromDB = async (userId: number) => {
    const result = await pool.query(`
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
    `);

    return result.rows;
};

const cancelEventFromDb =  async (bookingId: string, userId: string) => {
    return withTransaction(async (client) => {
        // 1. exists (404), then owner (403)
        const bookingRes = await client.query(`SELECT * FROM bookings WHERE id = $1 FOR UPDATE`, [bookingId]);
        if (bookingRes.rowCount === 0) throw new AppError(404, "Booking not found");
        const booking = bookingRes.rows[0];
        if (booking.attendee_id !== userId) throw new AppError(403, "Forbidden");

        // 2. already cancelled
        if (booking.status === "cancelled") throw new AppError(409, "Booking is already cancelled");

        // 3. event already started
        const eventRes = await client.query(`SELECT date FROM events WHERE id = $1 FOR UPDATE`, [booking.event_id]);
        if (new Date(eventRes.rows[0].date) <= new Date()) {
            throw new AppError(400, "Cannot cancel a booking after the event has started");
        }

        // 4. cancel + give seats back
        const updated = await client.query(
            `UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *`,
            [bookingId]
        );
        await client.query(
            `UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
        );
        return updated.rows[0];
    });
};

export const bookingService = {
    bookingEventInDb,
    getAllBookingsFromDB,
    cancelEventFromDb
}