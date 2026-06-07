const fs = require('fs');
const logger = require('../utils/consoleLogger.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

async function init(client) {
    const commandsFolder = fs.readdirSync(`./src/commands`);
    const commandsArray = [];

    for (const folder of commandsFolder) {
        const commandsFiles = fs.readdirSync(`./src/commands/${folder}`).filter(file => file.endsWith('.js'));

        for (const file of commandsFiles) {
            const command = require(`../commands/${folder}/${file}`);

            if (!command.data.name) {
                return logger.error("Błąd ładowania komendy " + command.data.name.toUpperCase() + ": Missing \"name\" argument.");
            } else if (!command.data.description) {
                return logger.error("Błąd ładowania komendy " + command.data.name.toUpperCase() + ": Missing \"description\" argument.");
            } else if (!command.data.permissions) {
                return logger.error("Błąd ładowania komendy " + command.data.name.toUpperCase() + ": Missing \"permissions\" argument.");
            } else if (!command.data.cooldown) {
                return logger.error("Błąd ładowania komendy " + command.data.name.toUpperCase() + ": Missing \"cooldown\" argument.");
            };
        
            client.commands.set(command.data.name, { 
                ...command.data, 
                run: command.run 
            });
        
            commandsArray.push(command.data);
        
            logger.info("Komenda " + command.data.name.toUpperCase() + " została załadowana.");
        };
    };

    client.on('ready', async () => {
        commandsArray.forEach(async commandData => {
            client.guilds.cache.forEach(async guild => {
                await guild?.commands.create(commandData);
            });
        });
    });
};

module.exports = { init };