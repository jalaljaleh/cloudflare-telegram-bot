// src/telegram/modules/help.js
import CommandBase from '../CommandBase.js';

const TELEGRAM_CHAR_LIMIT = 2000;

export default class HelpCommand extends CommandBase {
    constructor(env = {}) {
        super(env);
    }

    truncate(text = '', limit = TELEGRAM_CHAR_LIMIT) {
        if (!text) return '';
        return text.length > limit ? text.slice(0, limit) + '\n\n...truncated' : text;
    }

    // runCommand performs full flow and sends via client
    async runCommand(params = {}, env = {}, message = {}, client = null) {
      
        const chatId = message?.chat?.id;

        const lines = [
            '*Available commands*',
            '',
            '/start - Start and quick intro',
            '/help - This help message',
        ];

        const out = this.truncate(lines.join('\n'), TELEGRAM_CHAR_LIMIT);
        return client.sendMarkdownV2(chatId, out, { slice: TELEGRAM_CHAR_LIMIT, preserveUrls: true });
    }
}
