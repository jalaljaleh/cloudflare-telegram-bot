// src/telegram/TelegramClient.js
const TELEGRAM_API_BASE = 'https://api.telegram.org';
const MDV2_REGEX = /[\\_*[\]()~`>#+\-=|{}\.!]/g;
const URL_REGEX = /https?:\/\/[^\s]+/g;

export default class TelegramClient {
    constructor(env = {}, options = {}) {
        this.env = env || {};
        this.defaultSlice = options.defaultSlice || 3500;
        this.fetch = (options.fetch || globalThis.fetch).bind(globalThis);
    }

    safeSlice(s = '', n = 1000) { return String(s || '').slice(0, n); }

    getToken() {
        return (this.env && this.env.TELEGRAM_BOT_TOKEN) ||
            (typeof TELEGRAM_BOT_TOKEN !== 'undefined' && TELEGRAM_BOT_TOKEN) ||
            '';
    }

    mdEscapeV2(s = '') { return String(s).replace(MDV2_REGEX, (m) => '\\' + m); }

    shortenThenPreserveUrls(raw = '', slice = this.defaultSlice) {
        const s = String(raw || '');
        const truncated = s.length > slice ? s.slice(0, slice) : s;
        const parts = [];
        let last = 0;
        let m;
        while ((m = URL_REGEX.exec(truncated)) !== null) {
            const idx = m.index;
            if (idx > last) parts.push(this.mdEscapeV2(truncated.slice(last, idx)));
            parts.push(m[0]);
            last = idx + m[0].length;
        }
        if (last < truncated.length) parts.push(this.mdEscapeV2(truncated.slice(last)));
        const out = parts.join('');
        return s.length > slice ? out + this.mdEscapeV2('…') : out;
    }

    appendUserIdText(text = '', userId = '') {
        const idEsc = this.mdEscapeV2(String(userId || ''));
        return `${this.safeSlice(text || '', 1800)}\n\nUser id: \`${idEsc}\``;
    }

    async apiPost(method, payload = {}) {
        const token = this.getToken();
        if (!token) throw new Error('bot token not configured');
        const url = `${TELEGRAM_API_BASE}/bot${token}/${method}`;
        const res = await this.fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const j = await res.json().catch(() => null);
        if (!j) throw new Error('empty response from telegram');
        if (j.ok === false) {
            const err = new Error(j.description || 'telegram error');
            err.payload = j;
            throw err;
        }
        return j.result;
    }

    async sendMessage(chat_id, text, opts = {}) {
        const { parse_mode = 'MarkdownV2', disable_web_page_preview = true, ...rest } = opts;
        const payload = Object.assign({ chat_id, text, parse_mode, disable_web_page_preview }, rest);
        return this.apiPost('sendMessage', payload);
    }

    async sendMarkdownV2(chat_id, rawText, { slice = this.defaultSlice, preserveUrls = true, ...opts } = {}) {
        const text = preserveUrls ? this.shortenThenPreserveUrls(rawText, slice) : this.mdEscapeV2(this.safeSlice(rawText, slice));
        return this.sendMessage(chat_id, text, Object.assign({ parse_mode: 'MarkdownV2' }, opts));
    }

    async sendPlain(chat_id, rawText, { slice = this.defaultSlice, ...opts } = {}) {
        const text = this.safeSlice(String(rawText || ''), slice);
        return this.sendMessage(chat_id, text, Object.assign({ parse_mode: undefined }, opts));
    }

    async reply(chat_id, text, reply_to_message_id = null, opts = {}) {
        const options = reply_to_message_id ? Object.assign({}, opts, { reply_to_message_id }) : opts;
        return this.sendMessage(chat_id, text, options);
    }

    async forwardMessage(chat_id, from_chat_id, message_id) {
        return this.apiPost('forwardMessage', { chat_id, from_chat_id, message_id });
    }
}

export function createTelegramClient(env = {}, opts = {}) { return new TelegramClient(env, opts); }
