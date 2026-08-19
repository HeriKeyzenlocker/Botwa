import fs from 'fs';
import chalk from 'chalk';
import config from '../settings.js';
import { isAdmin, loadPremium, savePremium } from '../lib/utils.js';

const PREFIX = config.prefix;
const OWNER = config.owner;
let antiLink = config.antiLink;
let welcomeEnabled = config.welcomeEnabled;
const premiumPath = config.database + '.json';

export default async function handler(m, sock) {
    try {
        const { chat, sender, text, isGroup, isOwner } = m;
        let premium = loadPremium(premiumPath);
        
        if (text && text.startsWith(PREFIX)) {
            const command = text.slice(1).split(' ')[0].toLowerCase();
            const args = text.slice(1 + command.length).trim();

            console.log(chalk.green(`[CMD] ${command} dari ${sender}`));

            switch (command) {
                case 'menu':
                case 'help':
                    const menuText = `
╭── 「 *INFO BOT* 」
│ ネ 𝐃𝐞𝐯𝐞𝐥𝐨𝐩𝐞𝐫 : ${config.developer}
│ ネ 𝐁𝐨𝐭 𝐍𝐚𝐦𝐞 : ${config.botName}
│ ネ 𝐕𝐞𝐫𝐬𝐢𝐨𝐧 : ${config.version}
│ ネ 𝐌𝐨𝐝𝐞 : PRIVAT & GRUP ✅
╰──────────────𖣐

┏━『 𝗚𝗨𝗔𝗥𝗗𝗜𝗔𝗡 𝗠𝗘𝗡𝗨 』
┃/mute - Mute grup
┃/unmute - Unmute grup
┃/close - Tutup grup
┃/open - Buka grup
┃/ping - Mention semua
┃/self - Balas otomatis
┃/public - Status grup
┃/admin - Daftar admin
┃/kick @user - Kick user
┃/promote @user - Naikin admin
┃/demote @user - Turunin admin
┃/welcome on/off - Welcome
┃/antilink on/off - Anti-link
┃/menu - Menu bantuan
┃/infobot - Info bot
┃/addprem @user - Add premium
┃/delprem @user - Delete premium
┃/listprem - List premium
┗━━━━━━━━━━━━━━━
`;
                    await sock.sendMessage(chat, { text: menuText });
                    break;

                case 'ping':
                    if (!isGroup) {
                        await sock.sendMessage(chat, { text: '🏓 Pong!' });
                        return;
                    }
                    const metadata = await sock.groupMetadata(chat);
                    const mentions = metadata.participants.map(p => p.id);
                    await sock.sendMessage(chat, {
                        text: '🔔 Ping! ' + mentions.map(p => `@${p.split('@')[0]}`).join(' '),
                        mentions: mentions
                    });
                    break;

                case 'mute':
                    if (!isGroup) {
                        await sock.sendMessage(chat, { text: '❌ Command ini khusus grup!' });
                        return;
                    }
                    if (!isOwner) {
                        await sock.sendMessage(chat, { text: '❌ Hanya owner!' });
                        return;
                    }
                    await sock.groupSettingUpdate(chat, 'announcement');
                    await sock.sendMessage(chat, { text: '🔇 Grup di-mute!' });
                    break;

                case 'unmute':
                    if (!isGroup) {
                        await sock.sendMessage(chat, { text: '❌ Command ini khusus grup!' });
                        return;
                    }
                    if (!isOwner) {
                        await sock.sendMessage(chat, { text: '❌ Hanya owner!' });
                        return;
                    }
                    await sock.groupSettingUpdate(chat, 'not_announcement');
                    await sock.sendMessage(chat, { text: '🔊 Grup di-unmute!' });
                    break;

                case 'close':
                    if (!isGroup) {
                        await sock.sendMessage(chat, { text: '❌ Command ini khusus grup!' });
                        return;
                    }
                    if (!isOwner) {
                        await sock.sendMessage(chat, { text: '❌ Hanya owner!' });
                        return;
                    }
                    await sock.groupSettingUpdate(chat, 'announcement');
                    await sock.sendMessage(chat, { text: '🔒 Grup ditutup!' });
                    break;

                case 'open':
                    if (!isGroup) {
                        await sock.sendMessage(chat, { text: '❌ Command ini khusus grup!' });
                        return;
                    }
                    if (!isOwner) {
                        await sock.sendMessage(chat, { text: '❌ Hanya owner!' });
                        return;
                    }
                    await sock.groupSettingUpdate(chat, 'not_announcement');
                    await sock.sendMessage(chat, { text: '🔓 Grup dibuka!' });
                    break;

                case 'public':
                    if (!isGroup) {
                        await sock.sendMessage(chat, { text: '❌ Command ini khusus grup!' });
                        return;
                    }
                    const groupMeta = await sock.groupMetadata(chat);
                    const status = groupMeta.announce ? '🔒 Grup ditutup' : '🔓 Grup terbuka';
                    await sock.sendMessage(chat, { text: status });
                    break;

                case 'admin':
                    if (!isGroup) {
                        await sock.sendMessage(chat, { text: '❌ Command ini khusus grup!' });
                        return;
                    }
                    const adminData = await sock.groupMetadata(chat);
                    const adminList = adminData.participants
                        .filter(p => p.admin !== null)
                        .map(p => `@${p.id.split('@')[0]}`);
                    await sock.sendMessage(chat, {
                        text: '👑 Daftar Admin:\n' + adminList.join('\n'),
                        mentions: adminData.participants.filter(p => p.admin !== null).map(p => p.id)
                    });
                    break;

                case 'self':
                    await sock.sendMessage(chat, { text: '🤖 Halo! Saya bot penjaga grup.' });
                    break;

                case 'welcome':
                    if (!isGroup) {
                        await sock.sendMessage(chat, { text: '❌ Command ini khusus grup!' });
                        return;
                    }
                    if (!isOwner) {
                        await sock.sendMessage(chat, { text: '❌ Hanya owner!' });
                        return;
                    }
                    if (args === 'on') {
                        welcomeEnabled = true;
                        await sock.sendMessage(chat, { text: '✅ Welcome diaktifkan!' });
                    } else if (args === 'off') {
                        welcomeEnabled = false;
                        await sock.sendMessage(chat, { text: '✅ Welcome dimatikan!' });
                    } else {
                        await sock.sendMessage(chat, { text: '❌ Format: /welcome on/off' });
                    }
                    break;

                case 'antilink':
                    if (!isGroup) {
                        await sock.sendMessage(chat, { text: '❌ Command ini khusus grup!' });
                        return;
                    }
                    if (!isOwner) {
                        await sock.sendMessage(chat, { text: '❌ Hanya owner!' });
                        return;
                    }
                    if (args === 'on') {
                        antiLink = true;
                        await sock.sendMessage(chat, { text: '✅ Anti-link diaktifkan!' });
                    } else if (args === 'off') {
                        antiLink = false;
                        await sock.sendMessage(chat, { text: '✅ Anti-link dimatikan!' });
                    } else {
                        await sock.sendMessage(chat, { text: '❌ Format: /antilink on/off' });
                    }
                    break;

                case 'addprem':
                    if (!isOwner) {
                        await sock.sendMessage(chat, { text: '❌ Khusus owner!' });
                        return;
                    }
                    const mentionAdd = m.mentionedJid || [];
                    if (mentionAdd.length === 0) {
                        await sock.sendMessage(chat, { text: '❌ Tag user yang mau di-add premium!' });
                        return;
                    }
                    for (const jid of mentionAdd) {
                        if (!premium.includes(jid)) {
                            premium.push(jid);
                        }
                    }
                    savePremium(premiumPath, premium);
                    await sock.sendMessage(chat, { text: '✅ Premium berhasil ditambahkan!' });
                    break;

                case 'delprem':
                    if (!isOwner) {
                        await sock.sendMessage(chat, { text: '❌ Khusus owner!' });
                        return;
                    }
                    const mentionDel = m.mentionedJid || [];
                    if (mentionDel.length === 0) {
                        await sock.sendMessage(chat, { text: '❌ Tag user yang mau di-hapus premium!' });
                        return;
                    }
                    for (const jid of mentionDel) {
                        const index = premium.indexOf(jid);
                        if (index !== -1) {
                            premium.splice(index, 1);
                        }
                    }
                    savePremium(premiumPath, premium);
                    await sock.sendMessage(chat, { text: '✅ Premium berhasil dihapus!' });
                    break;

                case 'listprem':
                    if (!isOwner) {
                        await sock.sendMessage(chat, { text: '❌ Khusus owner!' });
                        return;
                    }
                    const premiumList = premium.map((jid, i) => {
                        return `${i+1}. @${jid.split('@')[0]}`;
                    }).join('\n');
                    await sock.sendMessage(chat, {
                        text: `👑 DAFTAR PREMIUM\n\n${premiumList || 'Tidak ada premium.'}`,
                        mentions: premium
                    });
                    break;

                case 'infobot':
                    await sock.sendMessage(chat, { 
                        text: `🤖 ${config.botName}\n\n` +
                              `📌 Mode: PRIVAT & GRUP\n` +
                              `👤 Owner: ${config.owner}\n` +
                              `📱 Versi: ${config.version}\n` +
                              `🔗 ${config.github || 'https://github.com/HeriKeyzenlocker'}`
                    });
                    break;

                default:
                    await sock.sendMessage(chat, { 
                        text: `❌ Command tidak dikenal! Ketik /menu` 
                    });
            }
        }

        // ANTI-LINK
        if (antiLink && text && text.match(/https?:\/\/[^\s]+/) && isGroup) {
            const isAdminLink = await isAdmin(sock, chat, sender);
            if (!isAdminLink && !isOwner) {
                await sock.sendMessage(chat, { 
                    text: `🚫 @${sender.split('@')[0]} dilarang kirim link!`, 
                    mentions: [sender] 
                });
            }
        }

    } catch (err) {
        console.log(chalk.red(`[ERROR] Handler: ${err.message}`));
    }
}
