
import { Router, Request, Response } from "express";
import stripe from "./stripe";
import prisma from "../lib/prisma";
import Stripe from "stripe";
import express from 'express';

const router = Router();

router.post(
  "/",
  express.raw({ type: "application/json" }),
  async (req: Request, res: Response) => {
    const signature = req.headers["stripe-signature"];

    if (!signature) {
      return res.status(400).send("Missing Stripe signature");
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
    } catch (error) {
      console.error("Webhook signature error:", error);
      return res.status(400).send("Invalid webhook signature");
    }

    try {
      // Payment successful
      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;

        const paymentId = session.metadata?.paymentId;

        if (paymentId && session.payment_status === "paid") {
          await prisma.payment.update({
            where: {
              id: paymentId,
            },
            data: {
              status: "PAID",
              stripePaymentIntentId:
                typeof session.payment_intent === "string"
                  ? session.payment_intent
                  : undefined,
            },
          });
        }
      }

      // Payment failed (asynchronous payment methods)
      if (event.type === "checkout.session.async_payment_failed") {
        const session = event.data.object as Stripe.Checkout.Session;

        const paymentId = session.metadata?.paymentId;

        if (paymentId) {
          await prisma.payment.update({
            where: {
              id: paymentId,
            },
            data: {
              status: "FAILED",
            },
          });
        }
      }

      return res.status(200).json({
        received: true,
      });

    } catch (error) {
      console.error("Webhook processing error:", error);

      return res.status(500).json({
        success: false,
        message: "Webhook processing failed",
      });
    }
  }
);

export default router;
