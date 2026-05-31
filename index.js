require("dotenv").config();

const { Client, GatewayIntentBits } = require("discord.js");
const axios = require("axios");
const cheerio = require("cheerio");

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

const postedCAs = new Set();

client.once("ready", () => {
    console.log(`✅ ${client.user.tag} online`);

    setInterval(checkTelegram, 15000);
});

async function checkTelegram() {
    try {

        const response = await axios.get(
            "https://t.me/s/Apexcoinz"
        );

        const $ = cheerio.load(response.data);

        const messages = $(".tgme_widget_message_text");

        const latest = messages.last().text();

        const match = latest.match(
            /\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/
        );

        if (!match) return;

        const ca = match[0];

        if (postedCAs.has(ca)) return;

        postedCAs.add(ca);

        const channel =
            await client.channels.fetch(
                process.env.POST_CHANNEL_ID
            );

        await channel.send(
            `🚀 **SNIPER LOCKED TARGET**\n\nCA:\n\`${ca}\``
        );

        console.log("Posted:", ca);

    } catch (err) {
        console.log(err.message);
    }
}

client.login(process.env.TOKEN);