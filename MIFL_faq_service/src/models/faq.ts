import mongoose from "mongoose";

const FaqSchema = new mongoose.Schema({
    user_id: {
        type: Number, required: true
    },
    question: {
        en: { type: String, required: true },
        hi: { type: String },
        bn: { type: String },
        mr: { type: String },
        de: { type: String },
        ru: { type: String }

    },
    answer: {
        en: { type: String, required: true },
        hi: { type: String },
        bn: { type: String },
        mr: { type: String },
        de: { type: String },
        ru: { type: String }
    },
});

export const Faq = mongoose.model('Faq', FaqSchema);