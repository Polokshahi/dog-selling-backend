import { Router } from "express";
import { createCheckoutSession } from "./payment.controller";
import { checkAuth } from "../middleware/checkAuth";

const router = Router();

router.post("/create-checkout-session",checkAuth, createCheckoutSession);

export default router;