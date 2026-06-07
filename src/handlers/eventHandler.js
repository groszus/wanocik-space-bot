const fs = require('fs');
const path = require('path');
const logger = require('../utils/consoleLogger.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

async function init(client) {
    const eventsFolder = path.join(__dirname, '..', 'events');

    const loadEvents = async (dir) => {
        const files = await fs.promises.readdir(dir);

        for (const file of files) {
            const filePath = path.join(dir, file);
            const stat = await fs.promises.lstat(filePath);

            if (stat.isDirectory()) {
                await loadEvents(filePath);
            } else if (file.endsWith('.js')) {
                const event = require(filePath);

                if (event && event.name) {
                    client.on(event.name, event.run.bind(null, client));

                    logger.info("Listener " + event.name.toUpperCase() + " został załadowany.");
                } else {
                    logger.error("Błąd ładowania listeneru " + file.toUpperCase().split(".")[0].toUpperCase() + ": Błędna struktura pliku.");
                };
            };
        };
    };

    await loadEvents(eventsFolder);
};

module.exports = { init };