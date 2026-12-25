import { rateLimit } from "express-rate-limit";


export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5, // Limit each IP to 5 requests per windowMs
    skipSuccessfulRequests: true, // Skip counting successful requests
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    standardHeaders: 'draft-8', // Enable the `RateLimit-*` headers

    message:{
        success: false,
        message: "Too many login attempts. Please try again later.",
    }
})

export const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5, // Limit each IP to 5 requests per windowMs
    skipSuccessfulRequests: true, // Skip counting successful requests
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    standardHeaders: 'draft-8', // Enable the `RateLimit-*` headers

    message:{
        success: false,
        message: "Too many register attempts. Please try again later.",
    }
})