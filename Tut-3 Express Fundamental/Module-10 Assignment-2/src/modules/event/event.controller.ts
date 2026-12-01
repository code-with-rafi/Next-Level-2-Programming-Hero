import type { Request, Response } from "express";
import { eventService } from "./event.service";


const createEvent = async(req:Request,res:Response)=>{
    try {
        const { title, description, category, date, location, total_seats, price } = req.body;

        if (!title || !description || !category || !date || !location) {
            return res.status(400).json({ status: false, message: "Missing required fields" });
        }
        if (!Number.isInteger(total_seats) || total_seats <= 0) {
            return res.status(400).json({ status: false, message: "total_seats must be greater than 0" });
        }
        if (typeof price !== "number" || price < 0) {
            return res.status(400).json({ status: false, message: "price must be 0 or greater" });
        }
        const result = await eventService.createEventIntoDB(req.body,req.user!.id);
        return res.status(200).json({
            status: true,
            message: "Event Created Successfully!!",
            data: result.rows[0]
        });
    } catch (error:any) {
        return res.status(500).json({
            status: false,
            message: error?.message,
            error : error
        });
    }
}

const getAllEvents = async (req:Request,res:Response)=>{
    try {
        const result = await eventService.getAllEventsFromDB();
        if(result.rowCount === 0){
            return res.status(500).json({
                status: false,
                message: "User Not Found"
            });
        }
        return res.status(200).json({
            status: true,
            message: "Event Retrieved Successfully!!",
            data: result.rows
        });
    } catch (error:any) {
        return res.status(500).json({
            status: false,
            message: error?.message,
            error : error
        });
    }
}

const getSingleEvents = async(req:Request,res:Response)=>{
    try {
        const {id} = req.params;
        const result = await eventService.getSingleEventFromDb(id as string);
        if(result.rowCount === 0){
            return res.status(500).json({
                status: false,
                message: "Event Not Found"
            });
        }
        return res.status(200).json({
            status: true,
            message: "Event Retrieved Successfully!!",
            data: result.rows[0]
        });
    } catch (error:any) {
        return res.status(500).json({
            status: false,
            message: error?.message,
            error : error
        });
    }
}

const updateEvents = async (req:Request,res:Response)=>{
    try {
        const {id} = req.params;
        const result = await eventService.updateEventInDb(req.body, id as string);
        if(result.rowCount === 0){
            return res.status(404).json({
            status: false,
            message: "User Not Found"
        });
        }
        return res.status(200).json({
            status: true,
            message: "Event Updated Successfully!!",
            data: result.rows[0]
        });
    } catch (error:any) {
        return res.status(500).json({
            status: false,
            message: error?.message,
            error : error
        });
    }
}

const deleteEvents = async (req:Request,res:Response)=>{
    try {
        const {id} = req.params;
        const result = await eventService.deleteEventFromDb(id as string);
        if(result.rowCount === 0){
            return res.status(500).json({
                status: false,
                message: "Event Not Found"
            });
        }
        return res.status(200).json({
            status: true,
            message: "Event Deleted Successfully!!",
            data: result.rows[0]
        });
        
    } catch (error:any) {
        return res.status(500).json({
            status: false,
            message: error?.message,
            error : error
        });
    }
}

export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvents,
    updateEvents,
    deleteEvents
}