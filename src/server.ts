import "dotenv/config";

import express from "express";
import cors from "cors";
import type { Request, Response } from "express";
import { auth } from "./lib/auth";
import { toNodeHandler } from "better-auth/node";
import { dogRouter } from "./Dogs/dog.route";
import { checkPermission } from "./middleware/permission";
import {  loginLimiter, registerLimiter } from "./middleware/authLimit";
import paymentRoute from "./config/payment.route";
import { checkAuth } from "./middleware/checkAuth";
import webhookRoute from "./config/webhook.route";


const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:5000",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);

app.use("/api/webhook/stripe", webhookRoute);

app.use(express.json());

// Login rate limit
app.use("/api/auth/sign-in/email", loginLimiter);

// Register rate limit
app.use("/api/auth/sign-up/email", registerLimiter);


// Better Auth
app.all("/api/auth/{*any}", toNodeHandler(auth));

// Health check
app.get("/", (req: Request, res: Response) => {
  res.send("Server is running");
});

app.use("/api", dogRouter);


// delete dog
app.use("/api/dogs", checkPermission, dogRouter);


// payment 

app.use("/api/payment", paymentRoute);





// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});