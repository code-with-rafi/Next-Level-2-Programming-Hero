import express from "express"
import config from "./config";
import { authRouter } from "./modules/auth/auth.route";

const app = express();

app.use(express.json())
app.use(express.text())
app.use(express.urlencoded({extended:true}))

app.get("/",(req,res)=>{
    res.send("hello world");
})


app.use("/api/v1/auth",authRouter)

export default app;