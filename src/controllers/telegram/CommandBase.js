// src/telegram/CommandBase.js
export default class CommandBase {
    constructor(env = {}) { this.env = env || {}; }

    // Subclasses implement and use the provided client to send messages.
    // client is an instance of TelegramClient.
    async runCommand(params = {}, env = {}, message = {}, client = null) {
        throw new Error('runCommand not implemented');
    }

}
