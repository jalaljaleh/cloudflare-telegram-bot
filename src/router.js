// src/router.js
import { AutoRouter } from 'itty-router';
import telegramController from './controllers/telegram/handler.js';

const router = AutoRouter();

router.get('/telegram', telegramController);
router.post('/telegram', telegramController);

// fallback
router.all('*', () => new Response('Empity', { status: 404 }));

export default { fetch: router.fetch };