// import translate from "translation-google";
import { Request, Response } from "express";
import redisClient from "../config/redis.config";
import { Faq } from "../models/faq";

const getTranslation = async (text: string) => {
    const language_codes = ['hi', 'bn', 'mr', 'de', 'ru'];
    try {
        const prompt = {
            contents: [
                {
                    parts: [
                        {
                            text: `Translate the following into the following languages:${language_codes.join(',')}. Return the output in this format as well as skip the introduction:\nlang_code= text\nOriginal:\nen:${text}`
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
            const errorText = await response.text();
    	    console.error("Translation API Error:", response.status, response.statusText, errorText);
	    throw Error('Error in translating the faqs.')
        }
        const data = await response.json();

        // console.log(data.candidates[0].content)
        const returnValue = data.candidates[0].content.parts[0].text.split('\n')
        return returnValue
    } catch (error) {
        throw error
    }
}

export const editFaq = async (req: Request, res: Response) => {
    const { answer, question, userId } = req.body;
    const { id } = req.params;
    try {
        const existingFaq = await Faq.findById(id);
        if (!existingFaq) {
            res.status(404).json({ message: 'No FAQ exists with the provided ID' });
            return
        }

        const updateObject: any = { question: {}, answer: {} };

        if (question) {
            updateObject.question.en = question;
            const values = await getTranslation(question)
            values.forEach((val: string) => {
                if (val.trim() !== '') {
                    const [lang, ques] = val.split('=')
                    updateObject.question[lang]= ques
                }
            })

        }

        if (answer) {
            updateObject.answer.en = answer;
            const values = await getTranslation(answer)
            values.forEach((val: string) => {
                if (val.trim() !== '') {
                    const [lang, ans] = val.split('=')
                    updateObject.answer[lang]= ans
                }
            })
        }

        const updatedFaq = await Faq.updateOne({ _id: id }, { $set: updateObject });

        if (updatedFaq.modifiedCount === 0) {
            res.status(400).json({ message: 'No changes were made' });
            return
        }

        await redisClient.del([`${userId}:en`, `${userId}:hi`, `${userId}:bn`, `${userId}:mr`, `${userId}:de`, `${userId}:ru`]);

        const faq = await Faq.findById(id)

        res.status(200).json({ 
            message: 'Successfully updated',
            updatedFaq: faq
        });
        return
    } catch (error) {
        console.error("Error Editing FAQ:", error);
        res.status(500).json({ message: 'A server error occurred. Please try again later.' });
        return
    }
};
