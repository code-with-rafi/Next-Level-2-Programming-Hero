import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import AppError from "../../utils/sendResponse";


const bookingEvent = async(req:Request,res:Response)=>{
    try {
        const { event_id, tickets_booked } = req.body;

        if (event_id <= 0) {
            return AppError(res,{
                statuscode:400,
                success: false,
                message: "event id must be a valid event id"
            });
        }
        if (tickets_booked <= 0) {
            return AppError(res,{
                statuscode:400,
                success: false,
                message: "tickets booked must be greater than 0"
            });
        }
        const booking = await bookingService.bookingEventInDb(res,req.body,req.user!.id)
        return AppError(res, {
            statuscode: 200,
            success: true,
            message: "Event Created Successfully",
            data: booking
        });
    }  catch (error:any) {
        return AppError(res,{
            statuscode:500,
            success: false,
            message: error?.message,
            error : error
        });
    }
}

const getAllBookingEvent = async(req:Request,res:Response)=>{
    try {
        const result = await bookingService.getAllBookingsFromDB(req.user!.id, req.user!.role)
         return AppError(res, {
            statuscode: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result
        });
    }  catch (error:any) {
        return AppError(res,{
            statuscode:500,
            success: false,
            message: error?.message,
            error : error
        });
    }
}

const cancelBookingEvent = async(req:Request,res:Response)=>{
    try {
        const {id} = req.params;
        const result = await bookingService.cancelEventFromDb(res,id as string,req.user!.id);
        if(result.rowCount === 0){
            return res.status(500).json({
                status: false,
                message: "Event Not Found"
            });
        }
        return res.status(200).json({
            status: true,
            message: "Event cancel Successfully!!",
            data: result
        });
        
    } catch (error:any) {
        return AppError(res,{
            statuscode:500,
            success: false,
            message: error?.message,
            error : error
        });
    }
}

export const bookingController = {
    bookingEvent,
    getAllBookingEvent,
    cancelBookingEvent
}