import fs from 'fs';
import chalk from 'chalk';

export function extractText(msg) {
    try {
        if (!msg || !msg.message) return '';
        const message = msg.message;
        if (message.conversation) return message.conversation;
        if (message.extendedTextMessage?.text) return message.extendedTextMessage.text;
        if (message.imageMessage?.caption) return message.imageMessage.caption;
        if (message.videoMessage?.caption) return message.videoMessage.caption;
        if (message.documentMessage?.caption) return message.documentMessage.caption;
        return '';
    } catch (err) {
        return '';
    }
}

export function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function loadPremium(path) {
    try {
        if (!fs.existsSync(path)) {
            fs.writeFileSync(path, JSON.stringify([]));
            return [];
        }
        return JSON.parse(fs.readFileSync(path));
    } catch (err) {
        return [];
    }
}

export function savePremium(path, data) {
    try {
        fs.writeFileSync(path, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        return false;
    }
}

export async function isAdmin(sock, chat, jid) {
    try {
        if (!chat.endsWith('@g.us')) return false;
        const metadata = await sock.groupMetadata(chat);
        const user = metadata.participants.find(p => p.id === jid);
        return user?.admin !== null && user?.admin !== undefined;
    } catch (err) {
        return false;
    }
}
