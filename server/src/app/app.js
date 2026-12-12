import express from "express";
import cors from "cors";
import router from "./routes/authRoutes.js";
import verificationRouter from "./routes/verificationRoutes.js";
import cookieParser from "cookie-parser";
import config from "./config/config.js";
import customerProfileRouter from "./routes/customerProfileRoutes.js";
import addressRouter from "./routes/addressRoutes.js";
import { notFoundHandler, errorHandler } from "./middlewares/errorMiddleware.js";

const app = express();


app.use(cors({
    origin: config.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json())
app.use(cookieParser())

app.use("/api/auth", router)
app.use("/api/verification",verificationRouter)
app.use("/api/customers", customerProfileRouter)
app.use("/api/addresses",addressRouter)

app.use(notFoundHandler);
app.use(errorHandler);

export default app;