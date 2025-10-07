import { Request, Response } from "express";
import redisClient from "../config/redis.config";
import { Faq } from "../models/faq";
import { faqSchema } from "./validation";

export const postFaq = async (req: Request, res: Response) => {
    try {
        // const language_codes = ['hi', 'bn', 'fr', 'de', 'ja'];
        const language_codes = ['hi', 'bn', 'mr', 'de', 'ru'];
        const { value, error } = faqSchema.validate(req.body);
        const id = value.user_id;
        console.log('post controller started executing.');
       	if (error) {
            console.log(error.details);
            res.status(400).json({ message: error.details[0].message });
            return
        }

        const existingFaq = await Faq.findOne({
            question: value.question
        });

        //here i have considered that dublicate faqs questions are not allowed.
        if (existingFaq) {
            console.log(existingFaq)
            res.status(409).json({
                message: 'FAQ question already exists.'
            })
            return
        }
        const ans= value.answer.

        console.log(value.answer)

        const prompt = {
            contents: [
                {
                    parts: [
                        {
                            text: `Translate the following Q&A into the following languages:${language_codes.join(',')}. Return the output in this format as well as skip the introduction:\nlang_code= answer:question\nOriginal:\nen:${value.question}:${value.answer}`
                        }
                    ]
                }
            ]
        }

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
            method: 'POST',
            body: JSON.stringify(prompt),
            headers: {
                'Content-type': 'application/json'
            }
        });

        if (!response.ok) {
            res.status(500).json({
                message: 'Error in translating the faqs.'
            })
            return;
        }

        const data = await response.json();

        const translatedMapping: any = {}
        const formatedData = data.candidates[0].content.parts[0].text.split(/\n/);

        formatedData.forEach((value: string) => {
            if (value.trim() !== "") {
                const [lang, qa] = value.split('=');
                const colonIndex = qa.indexOf(':');

                if (colonIndex !== -1) {
                    const question = qa.slice(0, colonIndex).trim();
                    const answer = qa.slice(colonIndex + 1).trim();

                    translatedMapping[lang] = {
                        question,
                        answer
                    };
                }
            }
        });


        const newFaq = await Faq.create({
            user_id: id,
            question: {
                en: value.question,
                hi: translatedMapping['hi'].question,
                bn: translatedMapping['bn'].question,
                mr: translatedMapping['mr'].question,
                de: translatedMapping['de'].question,
                ru: translatedMapping['ru'].question
            },
            answer: {
                en: value.answer,
                hi: translatedMapping['hi'].answer,
                bn: translatedMapping['bn'].answer,
                mr: translatedMapping['mr'].answer,
                de: translatedMapping['de'].answer,
                ru: translatedMapping['ru'].answer
            },
        });

        await redisClient.del([`${id}:en`, `${id}:hi`, `${id}:bn`, `${id}:mr`, `${id}:de`, `${id}:ru`]);

        res.status(201).json({
            message: 'Faq question successfully created',
            faq: newFaq,
        })
        return

    } catch (error) {
        console.error("Error in Posting FAQ:", error);
        res.status(500).json({
            message: 'A server error occurred. Please try again later.'
        });
        return
    }
}
