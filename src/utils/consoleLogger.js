const consoleColors = require('colors');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

async function good(message) {
    let consoleFormat = `${consoleColors.white("[  ")} ${consoleColors.green("OK")} ${consoleColors.white("  ]")}`;

    console.log(consoleFormat + " " + consoleColors.white(message));
};

async function info(message) {
    let consoleFormat = `${consoleColors.white("[ ")} ${consoleColors.yellow("INFO")} ${consoleColors.white(" ]")}`;

    console.log(consoleFormat + " " + consoleColors.white(message));
};

async function error(message) {
    let consoleFormat = `${consoleColors.white("[")} ${consoleColors.red("FAILED")} ${consoleColors.white("]")}`;

    console.log(consoleFormat + " " + consoleColors.white(message));
};

module.exports = { good, info, error };