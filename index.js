import { 
    default as makeWASocket, 
    useMultiFileAuthState, 
    DisconnectReason, 
    Browsers
} from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import readline from 'readline';
import chalk from 'chalk';
import config from './settings.js';
import { extractText, delay } from './lib/utils.js';
import handler from './system/handler.js';

const PREFIX = config.prefix;
const OWNER = config.owner;

function question(text) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });
    return new Promise((resolve) => {
        rl.question(text, resolve);
    });
}

async function serialize(chatUpdate) {
    try {
        const m = {};
        if (chatUpdate.key) {
            m.key = chatUpdate.key;
            m.id = chatUpdate.key.id;
            m.isBot = chatUpdate.key.fromMe || false;
            m.chat = chatUpdate.key.remoteJid;
            m.sender = chatUpdate.key.participant || chatUpdate.key.remoteJid;
            m.fromMe = chatUpdate.key.fromMe;
            m.isGroup = m.chat?.endsWith('@g.us') || false;
            m.pushName = chatUpdate.pushName || '';
            m.text = extractText(chatUpdate);
            if (m.text) m.text = m.text.trim();
            m.isOwner = m.sender?.split('@')[0] === OWNER;
            if (chatUpdate.message?.extendedTextMessage?.contextInfo?.mentionedJid) {
                m.mentionedJid = chatUpdate.message.extendedTextMessage.contextInfo.mentionedJid;
            }
            m.body = m.text;
        }
        return m;
    } catch (err) {
        console.log(chalk.red(`[ERROR] serialize: ${err.message}`));
        return {};
    }
}

async function startBot() {
    console.log(chalk.cyan('═══════════════════════════════════════'));
    console.log(chalk.green(`  ${config.botName} v${config.version}`));
    console.log(chalk.cyan(`  Creator: ${config.developer}`));
    console.log(chalk.cyan('  Mode: PRIVAT & GRUP'));
    console.log(chalk.cyan('═══════════════════════════════════════'));

    const { state, saveCreds } = await useMultiFileAuthState(config.sessions);

    const sock = makeWASocket({
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: Browsers.ubuntu('Edge'),
        version: [2, 3000, 1019441105],
        syncFullHistory: false,
        markOnlineOnConnect: false,
        connectTimeoutMs: 60000,
        keepAliveIntervalMs: 10000,
    });

    if (!state.creds.registered) {
        console.log(chalk.yellow('\n[!] PAIRING CODE MODE'));
        console.log(chalk.white.bold('- Masukkan nomor WhatsApp Anda'));
        console.log(chalk.cyan('- Contoh: 628xxxxxxxxxx (tanpa +)\n'));
        
        let phoneNumber = await question(chalk.green.bold('– Nomor Anda: '));
        phoneNumber = phoneNumber.trim().replace(/[^0-9]/g, '');
        if (!phoneNumber.startsWith('62')) phoneNumber = '62' + phoneNumber;
        
        console.log(chalk.blue(`[INFO] Meminta pairing code...`));
        try {
            let code = null;
            for (let i = 0; i < 3; i++) {
                try {
                    code = await sock.requestPairingCode(phoneNumber);
                    break;
                } catch (err) {
                    console.log(chalk.yellow(`[RETRY ${i+1}/3] ${err.message}`));
                    await delay(2000);
                }
            }
            if (!code) {
                console.log(chalk.red('[ERROR] Gagal mendapatkan pairing code'));
                process.exit(1);
            }
            console.log(chalk.green(`\n[PAIRING CODE] ${code}`));
            console.log(chalk.cyan('\n⏳ Menunggu koneksi...\n'));
        } catch (err) {
            console.log(chalk.red(`[ERROR] ${err.message}`));
            process.exit(1);
        }
    }

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            console.log(chalk.yellow(`[WARN] Disconnected: ${statusCode}`));
            if (statusCode !== DisconnectReason.loggedOut) {
                console.log(chalk.blue('[INFO] Reconnecting in 5s...'));
                setTimeout(startBot, 5000);
            }
        } else if (connection === 'open') {
            console.log(chalk.green('\n✅ Bot Connected!'));
            console.log(chalk.green('📱 Menunggu pesan...\n'));
            try {
                await sock.sendMessage(OWNER + '@s.whatsapp.net', { 
                    text: `🤖 ${config.botName} siap digunakan! Ketik /menu` 
                });
            } catch (e) {}
        }
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async (cht) => {
        try {
            if (!cht || !cht.messages || cht.messages.length === 0) return;
            const chatUpdate = cht.messages[0];
            if (!chatUpdate || !chatUpdate.message) return;
            if (chatUpdate.key.fromMe === true) return;
            const m = await serialize(chatUpdate);
            if (!m || !m.chat) return;
            console.log(chalk.blue(`[MSG] ${m.isGroup ? 'GROUP' : 'PRIVATE'} | ${m.sender} | ${m.text ? m.text.substring(0, 30) : '(empty)'}`));
            await handler(m, sock);
        } catch (err) {
            console.log(chalk.red(`[ERROR] ${err.message}`));
        }
    });

    return sock;
}

startBot().catch(err => {
    console.error(chalk.red('[FATAL]', err.message));
    process.exit(1);
});

process.on('SIGINT', () => {
    console.log(chalk.yellow('\n⏹️ Bot dihentikan.'));
    process.exit(0);
});
