import Joi from "joi";

export const faqSchema = Joi.object({
    user_id: Joi
        .number()
        .required(),
    question: Joi
        .string()
        .trim()
        .required(),
    answer: Joi
        .string()
        .trim()
        .required()
});