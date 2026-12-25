import "dotenv/config";

import express from "express";
import cors from "cors";
import type { Request, Response } from "express";
import { auth } from "./lib/auth.js";
import { toNodeHandler } from "better-auth/node";
import { dogRouter } from "./Dogs/dog.route.js";
import {  loginLimiter, registerLimiter } from "./middleware/authLimit.js";
import paymentRoute from "./config/payment.route.js";
import webhookRoute from "./config/webhook.route.js";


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

// Dogs: public reads, admin-only writes (see dog.route.ts)
app.use("/api/dogs", dogRouter);


// payment 

app.use("/api/payment", paymentRoute);





// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});