const mongoose = require('mongoose');
const logger = require('../utils/consoleLogger.js');
const config = require('../config.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

mongoose.Promise = global.Promise;
mongoose.set(`strictQuery`, true);

mongoose.connection.on("error", async (error) => {
    logger.error("Wystąpił błąd podczas łączenia się z bazą danych: " + error.message);
});

mongoose.connection.on("connected", async () => {
    logger.good("Połączenie z bazą danych zostało nawiązane.");
});

mongoose.connection.on("disconnected", async () => {
    logger.info("Połączenie z bazą danych zostało zakończone.");
});

mongoose.connection.on("reconnected", async () => {
    logger.good("Połączenie z bazą danych zostało przywrócone.");
});

async function init(client) {
    const mongoOptions = {
        autoIndex: false,
        connectTimeoutMS: 10000,
        family: 4,
    };

    await mongoose.connect(config.applicationConfig.mongoURI, mongoOptions);
    return mongoose.connection;
};

module.exports = { init };