import { Router } from "express";
import { createCheckoutSession } from "./payment.controller.js";
import { checkAuth } from "../middleware/checkAuth.js";

const router = Router();

router.post("/create-checkout-session",checkAuth, createCheckoutSession);

export default router;