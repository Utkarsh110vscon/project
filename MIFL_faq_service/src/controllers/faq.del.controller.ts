import { Request, Response } from "express";
import redisClient from "../config/redis.config";
import { Faq } from "../models/faq";

export const deleteFaq: (req: Request, res: Response) => void = async (req: Request, res: Response) => {
    try {
        const { userId }= req.query
        const delFaq = await Faq.findByIdAndDelete(req.params.id);

        if (!delFaq) {
            res.status(404).json({
                message: 'FAQ NOT FOUND!'
            });
            return;
        }

        await redisClient.del([`${userId}:en`, `${userId}:hi`, `${userId}:bn`, `${userId}:mr`, `${userId}:de`, `${userId}:ru`]);

        res.status(204).send();
        return;

    } catch (error) {
        console.error("Error deleting FAQ:", error);
        res.status(500).json({
            message: 'A server error occurred. Please try again later.'
        });
        return;
    }
};