const config = require('../config');

async function sendLog(client, channelId, message) {
  if (!channelId) return;
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (channel?.isTextBased()) await channel.send({ content: message }).catch(() => {});
}

const staffLog = (client, message) => sendLog(client, config.channels.staffLog, message);
const penaltyLog = (client, message) => sendLog(client, config.channels.penaltyLog || config.channels.staffLog, message);
const paymentLog = (client, message) => sendLog(client, config.channels.paymentLog || config.channels.staffLog, message);

module.exports = { staffLog, penaltyLog, paymentLog };
