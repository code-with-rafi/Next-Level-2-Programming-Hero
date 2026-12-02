import express from "express"
import config from "./config";
import { authRouter } from "./modules/auth/auth.route";
import { logger } from "./middleware/logger";
import cookieParser from "cookie-parser"
import cors from "cors"
import { eventRouter } from "./modules/event/event.route";
import { bookingRouter } from "./modules/booking/booking.route";
import auth from "./middleware/auth";
import { User_Role } from "./types";
import globalErrorHandler from "./middleware/globalErrorHandler";


const app = express();

const corsOptions = {
    origin : [`http://localhost:${config.port}/`,"https://event-management-sigma-one.vercel.app"],
    optionSuccessStatus : 200
}
app.use(cors(corsOptions))
app.use(cookieParser())
app.use(express.json())
app.use(express.text())
app.use(express.urlencoded({extended:true}))
app.use(logger)

app.get("/",(req,res)=>{
     res.status(200).json({
            status: true,
            message: "Build Successfully!!"
        });
})


app.use("/api/v1/auth",authRouter)
app.use("/api/v1/events",eventRouter)
app.use("/api/v1/bookings",bookingRouter)

app.use(globalErrorHandler)

export default app;