import Redis from 'ioredis'
import dotenv from 'dotenv';

//Upstash Redis In Memory Database is Used.
dotenv.config();

if (!process.env.REDIS_URL) {
    console.log('REDIS_URL is not defined');
    process.exit(1);
}

const redis = new Redis(process.env.REDIS_URL, {
    tls: {},
});

redis.on('connect', () => {
    console.log('Connection to redis database successfully!');
});

redis.on('error', (error) => {
    console.log('error connecting to redis: ', error);
});

export default redis;