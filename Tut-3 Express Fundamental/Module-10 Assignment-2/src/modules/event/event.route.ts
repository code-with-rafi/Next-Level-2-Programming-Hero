import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";
import { User_Role } from "../../types";


const router = Router()

router.post("/",auth(User_Role.organizer),eventController.createEvent)
router.get("/",eventController.getAllEvents)
router.get("/:id",eventController.getSingleEvents)
router.put("/:id",auth(User_Role.organizer),eventController.updateEvents)
router.delete("/:id",auth(User_Role.organizer),eventController.deleteEvents)

export const eventRouter = router; 