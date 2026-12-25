
import { Router, Request, Response } from "express";
import stripe from "./stripe.js";
import prisma from "../lib/prisma.js";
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
      if (
        event.type === "checkout.session.completed" ||
        event.type === "checkout.session.async_payment_succeeded"
      ) {
        const session = event.data.object as Stripe.Checkout.Session;

        const paymentId = session.metadata?.paymentId;

        if (paymentId && session.payment_status === "paid") {
          await prisma.$transaction(async (tx) => {
            const payment = await tx.payment.findUniqueOrThrow({
              where: { id: paymentId },
            });

            // Stripe can deliver the same event more than once
            if (payment.status === "PAID" || payment.status === "REFUND_REQUIRED") {
              return;
            }

            // Only one payment can flip isSold from false to true
            const sold = await tx.dog.updateMany({
              where: { id: payment.dogId, isSold: false },
              data: { isSold: true },
            });

            if (sold.count === 0) {
              console.error(
                `Payment ${paymentId}: dog ${payment.dogId} is already sold or deleted, refund required`
              );
            }

            await tx.payment.update({
              where: { id: paymentId },
              data: {
                status: sold.count === 1 ? "PAID" : "REFUND_REQUIRED",
                ...(typeof session.payment_intent === "string" && {
                  stripePaymentIntentId: session.payment_intent,
                }),
              },
            });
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
