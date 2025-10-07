import express from 'express';
import bodyParser from 'body-parser';
import { configDotenv } from 'dotenv';
import faqRouter from './routers/faqRouter';
import { connectMongodb } from './config/mongodb';
import cors from 'cors'

const app = express()
configDotenv();

const corsOptions = {
    origin: process.env.FRONTEND_URL,
    optionsSuccessStatus: 200
}

app.use(cors(corsOptions))

const port = process.env.PORT;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use('/api', faqRouter);

app.get("/", async (req, res) => {
    try {
        res.send("hello developers!");
    } catch (err) {
        res.send("error in home route")
        console.log(err);
    }
})

app.listen(port, async () => {
    await connectMongodb();
    console.log(`Sever is listening to port: ${port}`);
});

export default app;