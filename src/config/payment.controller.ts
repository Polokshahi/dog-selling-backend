import prisma from "../lib/prisma.js";
import stripe from "./stripe.js";

export const createCheckoutSession = async (req: any, res: any) => {

    try{

        const {dogId} = req.body;

        const dog = await prisma.dog.findUnique({

            where: {
                id : dogId
            }
        
        })

        if(!dog){
            return res.status(404).json({
                success: false,
                message: "Dog not found",
            });
        }

        if(dog.isSold){
            return res.status(409).json({
                success: false,
                message: "This dog is already sold",
            });
        }


            // এখানে Stripe Checkout Session তৈরি করব


           const userId = req.user?.id;

if (!userId) {
  return res.status(401).json({
    success: false,
    message: "Please login first",
  });
}




    const payment = await prisma.payment.create({
        data:{
            userId,
            dogId: dog.id,
            amount: dog.price,
            currency: "usd",
            status: "PENDING"
        }
    })


    const session = await stripe.checkout.sessions.create({
      mode: "payment",

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: dog.name,
              description: dog.breed,
              images: dog.image ? [dog.image] : [],
            },
            unit_amount: Math.round(dog.price * 100),
          },
          quantity: 1,
        },
      ],

      success_url: `http://localhost:3000/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:3000/payment/cancel`,

      metadata: {
        paymentId: payment.id,
        dogId: dog.id,
        userId,
      },
    });


  await prisma.payment.update({
  where: {
    id: payment.id,
  },
  data: {
    stripeSessionId: session.id,
  },
});

    return res.status(200).json({
      success: true,
      message: "Checkout session created",
      url: session.url,
    });





    }catch(error){
        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Payment failed",
        
        });
    }
  
};