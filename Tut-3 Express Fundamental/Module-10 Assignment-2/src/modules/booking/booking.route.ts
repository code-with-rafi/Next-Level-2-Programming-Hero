import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";
import { User_Role } from "../../types";


const router = Router()

router.post("/",auth(User_Role.attendee,User_Role.organizer),bookingController.bookingEvent);
router.get("/",auth(User_Role.attendee,User_Role.organizer),bookingController.getAllBookingEvent);
router.patch("/:id/cancel",auth(User_Role.attendee,User_Role.organizer),bookingController.cancelBookingEvent);


export const bookingRouter = router;