import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import AppError from "../../utils/appError";
import sendResponse from "../../utils/sendResponse";


const bookingEvent = async(req:Request,res:Response)=>{
    try {
        const { event_id, tickets_booked } = req.body ?? {};

        if (!Number.isInteger(event_id) || event_id <= 0) {
            throw new AppError(400, "Validation Error", 
                [{ field: "event_id", message: "Must be a valid event id" }]
            );
        }
        if (!Number.isInteger(tickets_booked) || tickets_booked < 1) {
            throw new AppError(400, "Validation Error", 
                [{ field: "tickets_booked", message: "Must be at least 1" }]
            );
        }
        const booking = await bookingService.bookingEventInDb({ event_id, tickets_booked }, req.user!.id)
        sendResponse(res, 201, "Tickets booked successfully", booking.rows[0]);
    }  catch (error:any) {
        sendResponse(res, 500,  error?.message, error);
    }
}

const getAllBookingEvent = async(req:Request,res:Response)=>{
    try {
        const result = await bookingService.getAllBookingsFromDB(req.user!.id)
        sendResponse(res, 200, "Bookings retrieved successfully", result);
    }  catch (error:any) {
        sendResponse(res, 500,  error?.message, error);
    }
}

const cancelBookingEvent = async(req:Request,res:Response)=>{
    try {
        const {id} = req.params;
        const result = await bookingService.cancelEventFromDb(id as string,req.user!.id);
        if(result.rowCount === 0){
            throw new AppError(404, "Event not found");
        }
        sendResponse(res, 200, "Booking cancelled successfully", result);
        
    } catch (error:any) {
        sendResponse(res, 500,  error?.message, error);
    }
}

export const bookingController = {
    bookingEvent,
    getAllBookingEvent,
    cancelBookingEvent
}