import { Faq } from "../models/faq";
import redisClient from "../config/redis.config";
import { Request, Response } from "express";

export const getFaq = async (req: Request, res: Response) => {

    try {
        const lang = req.query.lang || 'en'
        const id = req.query.userId
        if (id === 'undefined') {
            res.status(400).json({
                message: 'id is required'
            });
            return
        }

        const redisKey = `${id}:${lang}`
        const cachedData = await redisClient.get(redisKey)

        if (cachedData) {
            console.log("Serving from Redis Cache");
            res.status(200).json(JSON.parse(cachedData))
            return
        }

        const faqs = await Faq.aggregate([
            {
                $match: {
                    user_id: Number(id)
                }
            },
            {
                $project: {
                    _id: 1,
                    answer: { $ifNull: [`$answer.${lang}`, '$answer.en'] },
                    question: { $ifNull: [`$question.${lang}`, '$question.en'] }
                }
            }
        ]);
        // const faqs = await Faq.find({user_id:id})

        if (!faqs.length) {
            res.status(404).json({
                message: 'No FAQs found at this time.',
            });
            return
        }
        await redisClient.set(redisKey, JSON.stringify(faqs), 'EX', 60)

        console.log('Serving from MongoDB Database')
        res.status(200).json({
            message: 'FAQs retrieved successfully.',
            faq: faqs
        });
        return

    } catch (error) {
        console.error("Error retrieving FAQs:", error);

        res.json({
            message: 'A server error occurred. Please try again later.'
        });
        return
    }
}
