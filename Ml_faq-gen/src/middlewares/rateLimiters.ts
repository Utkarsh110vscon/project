import rateLimiter from 'express-rate-limit'

export const authLimiter= rateLimiter({
    windowMs: 1000*60*5,
    max:20,
    message: 'Too many requests from this IP, please try again later.'
});

export const excessTokenLimiter= rateLimiter({
    windowMs: 1000*60*5,
    max:10,
    message: 'Too many requests from this IP, please try again later.'
});


export const reSendOtp= rateLimiter({
    windowMs: 1000*60*10,
    max: 10,
    message: 'Too many requests from this IP, please try again later.'
})

export const forgetPasswordLimiter= rateLimiter({
    windowMs: 1000*60*10,
    max: 15,
    message: 'Too many requests from this IP, please try again later.'
})