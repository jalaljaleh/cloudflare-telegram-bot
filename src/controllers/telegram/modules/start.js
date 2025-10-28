// src/telegram/modules/start.js
import CommandBase from '../CommandBase.js';

const TELEGRAM_CHAR_LIMIT = 2000;

export default class StartCommand extends CommandBase {
    constructor(env = {}) {
        super(env);
    }

    truncate(text = '', limit = TELEGRAM_CHAR_LIMIT) {
        if (!text) return '';
        return text.length > limit ? text.slice(0, limit) + '\n\n...truncated' : text;
    }

    // runCommand performs full flow and sends via client
    // params: { args } ; env ; message ; client: TelegramClient instance
    async runCommand(params = {}, env = {}, message = {}, client = null) {

        const chatId = message?.chat?.id;

        const lines = [
            '*Welcome to the Bot*',

            'Common commands:',
            '/help - Show available commands',
            '/version - Show latest release version',

        ];

        const out = this.truncate(lines.join('\n'), TELEGRAM_CHAR_LIMIT);
        // using MarkdownV2 send and let client preserve URLs if any
        return client.sendMarkdownV2(chatId, out, { slice: TELEGRAM_CHAR_LIMIT, preserveUrls: true });
    }
}
