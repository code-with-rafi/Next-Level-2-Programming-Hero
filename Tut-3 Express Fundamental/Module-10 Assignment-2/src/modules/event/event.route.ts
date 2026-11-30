import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";
import { User_Role } from "../../types";


const router = Router()

router.post("/",auth(User_Role.organizer),eventController.createEvent)
router.get("/",eventController.getAllEvents)

export const eventRouter = router; 