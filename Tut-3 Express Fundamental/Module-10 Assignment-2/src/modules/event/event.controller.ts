import type { Request, Response } from "express";
import { eventService } from "./event.service";
import AppError from "../../utils/appError";
import sendResponse from "../../utils/sendResponse";
import parseId from "../../utils/parseID";


const createEvent = async(req:Request,res:Response)=>{
    try {
        const { title, description, category, date, location, total_seats, price } = req.body;

        if (!title || !description || !category || !date || !location) {
            throw new AppError(400, "Validation Error", [
                { field: "body", message: "title, description, category, date and location are required" },
            ]);
        }
        if (isNaN(Date.parse(date))) {
            throw new AppError(400, "Validation Error", [{ field: "date", message: "Must be a valid date" }]);
        }
        if (!Number.isInteger(total_seats) || total_seats <= 0) {
            throw new AppError(400, "Validation Error", [{ field: "total_seats", message: "Must be greater than 0" }]);
        }
        if (typeof price !== "number" || price < 0) {
            throw new AppError(400, "Validation Error", [{ field: "price", message: "Must be 0 or greater" }]);
        }

        const result = await eventService.createEventIntoDB(req.body,req.user!.id);
        sendResponse(res, 201, "Event created successfully", result.rows[0]);

    } catch (error:any) {
        sendResponse(res, 500, error?.message, error);
    }
}

const getAllEvents = async (req:Request,res:Response)=>{
    try {
        const result = await eventService.getAllEventsFromDB();
        if(result.rowCount === 0){
            return res.status(500).json({
                status: false,
                message: "Event Not Found"
            });
        }
        sendResponse(res, 200, "Events retrieved successfully", result.rows);
    } catch (error:any) {
        sendResponse(res, 500, error?.message, error);
    }
}

const getSingleEvents = async(req:Request,res:Response)=>{
    try {
        const {id} = req.params;
        const result = await eventService.getSingleEventFromDb(id as string);
        if(result.rowCount === 0){
            throw new AppError(404, "Event not found");
        }
        sendResponse(res, 200, "Event retrieved successfully", result.rows[0]);
    } catch (error:any) {
        sendResponse(res, 500, error?.message, error);
    }
}

const updateEvents = async (req:Request,res:Response)=>{
    try {
        const {id} = req.params;
        const { title, description, category, date, location, total_seats, price } = req.body ?? {};

        if ([title, description, category, date, location, total_seats, price].every((v) => v === undefined)) {
            throw new AppError(400, 
                "Validation Error", 
                [
                    { 
                        field: "body",
                        message: "At least one field is required" 
                    }
                ]
            );
        }

        if (title !== undefined && (typeof title !== "string" || !title.trim())) {
            throw new AppError(400, "Validation Error", [{ field: "title", message: "Must be a non-empty string" }]);
        }
        if (description !== undefined && (typeof description !== "string" || !description.trim())) {
            throw new AppError(400, "Validation Error", [{ field: "description", message: "Must be a non-empty string" }]);
        }
        if (category !== undefined && (typeof category !== "string" || !category.trim())) {
            throw new AppError(400, "Validation Error", [{ field: "category", message: "Must be a non-empty string" }]);
        }
        if (location !== undefined && (typeof location !== "string" || !location.trim())) {
            throw new AppError(400, "Validation Error", [{ field: "location", message: "Must be a non-empty string" }]);
        }
        if (date !== undefined && (typeof date !== "string" || isNaN(Date.parse(date)))) {
            throw new AppError(400, "Validation Error", [{ field: "date", message: "Must be a valid date" }]);
        }
        if (total_seats !== undefined && (!Number.isInteger(total_seats) || total_seats <= 0)) {
            throw new AppError(400, "Validation Error", [{ field: "total_seats", message: "Must be greater than 0" }]);
        }
        if (price !== undefined && (typeof price !== "number" || price < 0)) {
            throw new AppError(400, "Validation Error", [{ field: "price", message: "Must be 0 or greater" }]);
        }

        const result = await eventService.updateEventInDb(id as string, req.user!.id, req.body);
        if(result.rowCount === 0){
            return sendResponse(res, 404, "Event not found");
        }
        sendResponse(res, 200, "Event Updated Successfully!!",result.rows[0]);
    } catch (error:any) {
        sendResponse(res, 500,  error?.message, error);
    }
}

const deleteEvents = async (req:Request,res:Response)=>{
    // try {
        const {id} = req.params;
    //     const result = await eventService.deleteEventFromDb(id as string);
    //     if(result.rowCount === 0){
    //         sendResponse(res, 404, "Event not found");
    //     }
    //     sendResponse(res, 200, "Event Deleted Successfully!!",result.rows[0]);
        
    // } catch (error:any) {
    //     sendResponse(res, 500,  error?.message, error);
    // }
    await eventService.deleteEventFromDb(id as string, req.user!.id);
    sendResponse(res, 200, "Event deleted successfully", null);
}

export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvents,
    updateEvents,
    deleteEvents
}