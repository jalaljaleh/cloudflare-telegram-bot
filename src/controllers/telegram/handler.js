// src/telegram/handler.js
import { createTelegramClient } from './TelegramClient.js';
import startCommand from './modules/start.js';
import helpCommand from './modules/help.js';

const MODULES = {
    start: startCommand,
    help: helpCommand,
  };

const DEFAULT_SLICE = 3500;

function parseCommand(text) {
    if (typeof text !== 'string') return null;
    const t = text.trim();
    if (!t.startsWith('/')) return null;
    const first = t.split(/\s+/)[0];
    const raw = first.slice(1).split('@')[0];
    if (!/^[\w-]+$/.test(raw)) return null;
    const args = t.split(/\s+/).slice(1);
    return { name: raw.toLowerCase(), args };
}

export default async function notificationWebhook(request, env, ctx) {
    if (request.method === 'GET') return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (request.method !== 'POST') return new Response('method not allowed', { status: 405 });

    let update = null;
    try { update = await request.json().catch(() => null); } catch { return new Response(JSON.stringify({ ok: false, error: 'invalid json' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }

    ctx.waitUntil((async () => {
        try {
            if (!update || !update.message) return;
            const message = update.message;
            const text = message.text || '';
            const chatId = message.chat?.id;
            const client = createTelegramClient(env, { defaultSlice: DEFAULT_SLICE });

            const cmd = parseCommand(text);

            if (cmd && MODULES[cmd.name]) {
                const ModuleClass = MODULES[cmd.name];
                const moduleInstance = new ModuleClass(env);

                try {
                    // now pass client into module.runCommand so module performs sends itself
                    await moduleInstance.runCommand({ args: cmd.args }, env, message, client);

                } catch (err) {
                    console.error('module runCommand error', err);
                    if (chatId) {
                        try { await client.sendMarkdownV2(chatId, client.mdEscapeV2('Command failed')); } catch (e) { /* swallow */ }
                    }
                }
                return;
            }

            const owner = env.TELEGRAM_OWNER_CHAT_ID;
            if (owner && message.message_id) {
                try { await client.forwardMessage(owner, message.chat?.id, message.message_id); } catch (e) { console.error('forward failed', e); }
            }
        } catch (err) {
            console.error('webhook background error', err);
        }
    })());

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}
