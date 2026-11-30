import type { Request, Response } from "express";
import { eventServer } from "./event.server";


const createEvent = async(req:Request,res:Response)=>{
    try {
        const result = await eventServer.createEventIntoDB(req.body);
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


export const eventController = {
    createEvent
}