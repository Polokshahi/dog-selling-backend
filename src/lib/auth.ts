import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "./prisma.js";


export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql", 
    }),

     trustedOrigins: [
     "http://localhost:5000",
    "http://localhost:3000",
  ],

    user:{

        additionalFields:{
            role:{
                type: "string",
                defaultValue: "user",
                required: false,
                input: false, // users must not be able to set their own role
            }
        }

    },

    emailAndPassword: {
        enabled: true,
    },

    socialProviders: {

        
        google:{
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }

        
    }


});



