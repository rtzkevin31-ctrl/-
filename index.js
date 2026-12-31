
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState
} from '@whiskeysockets/baileys';

import { Boom } from '@hapi/boom';
import qrcode from 'qrcode-terminal';

const BOT_NAME = 'THINU MD';
const PREFIX = '.';

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState('./session');

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log('THINU MD QR CODE');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      console.log('THINU MD CONNECTED!');
    }

    if (connection === 'close') {
      const reconnect =
        lastDisconnect?.error?.output?.statusCode !==
        DisconnectReason.loggedOut;

      if (reconnect) startBot();
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const from = msg.key.remoteJid;
      if (!from) continue;

      const body =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        '';

      const command = body.trim().toLowerCase();

      if (command === '.menu') {
        await sock.sendMessage(from, {
          text:
`╭━━━〔 🟣 ${BOT_NAME} 〕━━━╮
┃
┃  👑 BOT MENU
┃
┃  .menu
┃  .ping
┃  .owner
┃
╰━━━━━━━━━━━━━━━━━━╯
       POWERED BY THINU`
        });
      }

      else if (command === '.ping') {
        await sock.sendMessage(from, {
          text: '🟢 THINU MD is Online!'
        });
      }

      else if (command === '.owner') {
        await sock.sendMessage(from, {
          text: '👑 BOT OWNER: THINU'
        });
      }
    }
  });
}

startBot().catch(console.error);
