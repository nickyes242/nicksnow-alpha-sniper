require("dotenv").config();

const { Client, GatewayIntentBits } = require("discord.js");
const axios = require("axios");
const cheerio = require("cheerio");

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

const postedCAs = new Set();

const TELEGRAM_URL = "https://t.me/s/Apexcoinz";
const VIP_ROLE_ID = "1465123134758719528";

client.once("clientReady", () => {
    console.log(`✅ ${client.user.tag} online`);

    checkTelegram();
    setInterval(checkTelegram, 15000);
});

async function checkTelegram() {
    try {
        const response = await axios.get(TELEGRAM_URL);

        const $ = cheerio.load(response.data);

        const messages = $(".tgme_widget_message_text");

        messages.each(async (i, el) => {
            const text = $(el).text();

            const matches = text.match(/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/g);

            if (!matches) return;

            for (const ca of matches) {
                if (postedCAs.has(ca)) continue;

                postedCAs.add(ca);

                const channel = await client.channels.fetch(
                    process.env.POST_CHANNEL_ID
                );

                await channel.send(
                    `<@&${VIP_ROLE_ID}>\n\n🚀 SNIPER LOCKED TARGET\n\n${ca}`
                );

                console.log("Posted:", ca);
            }
        });

    } catch (err) {
        console.log(err.message);
    }
}

client.login(process.env.TOKEN);
