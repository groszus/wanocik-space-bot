const discord = require('discord.js');
const config = require('./config.js');
const logger = require('./utils/consoleLogger.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

const discordClient = new discord.Client(
    {
        intents: [
            discord.GatewayIntentBits.Guilds,
            discord.GatewayIntentBits.GuildMessages,
            discord.GatewayIntentBits.GuildMembers,
            discord.GatewayIntentBits.GuildPresences,
            discord.GatewayIntentBits.MessageContent,
            discord.GatewayIntentBits.GuildVoiceStates,
            discord.GatewayIntentBits.GuildMessageReactions,
        ],

        partials: [
            discord.Partials.Reaction,
            discord.Partials.Message,
            discord.Partials.Channel,
        ],
    },
);

module.exports = discordClient;

discordClient.commands = new discord.Collection();
discordClient.cooldowns = new discord.Collection();
discordClient.processingChannels = new Set();
discordClient.inviteCache = new Map();

discordClient.login(config.applicationConfig.botToken).catch(error => {
    if (error.message == 'An invalid token was provided.') {
        logger.error("Wprowadzony token jest nieprawidłowy, upewnij się że jest dobry lub wygeneruj nowy.");
        process.exit(1);
    } else if (error.message == 'Privileged intent provided is not enabled or whitelisted.') {
        logger.error("Przywilejowane intenty nie zostały aktywowane. Aby to zrobić, przejdź na stronę https://discord.com/developers/applications i włącz wszystkie intenty w zakładce \"Privileged Gateway Intents\".");
        process.exit(1);
    } else {
        logger.error(error.message);
        process.exit(1);
    };
}).then(
    require('./handlers/mongoHandler.js').init(discordClient),
    require('./handlers/commandHandler.js').init(discordClient),
    require('./handlers/eventHandler.js').init(discordClient),
);