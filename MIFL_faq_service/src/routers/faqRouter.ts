import { Router } from "express";
import { getFaq } from "../controllers/faq.get.controller";
import { postFaq } from "../controllers/faq.post.controller";
import { deleteFaq } from "../controllers/faq.del.controller";
import { editFaq } from "../controllers/faq.put.controller";

const router= Router();

router.get('/GET/faqs', getFaq);
router.post('/POST/faqs', postFaq);
router.delete('/DELETE/faqs/:id', deleteFaq);
router.put('/PUT/faqs/:id', editFaq);
 
export default router