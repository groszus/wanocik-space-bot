const config = require('../config.js');

const pl = require('../../lang/pl_lang.js');
const en = require('../../lang/en_lang.js');
const ru = require('../../lang/ru_lang.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

const allLangs = { pl, en, ru };

const getByPath = (obj, path) => {
    const chunks = String(path || "").split(".");
    let current = obj;

    for (const key of chunks) {
        if (current == null || typeof current !== "object") {
            return null;
        };

        current = current[key];
    };

    return current;
};

const format = (text, placeholders = {}) => {
    let output = String(text);

    for (const [key, value] of Object.entries(placeholders)) {
        output = output.replaceAll("{" + key + "}", value == null ? "" : String(value));
    };

    return output;
};

const getMemberLang = (member) => {
    if (!member || !member.roles || !member.roles.cache || !config.langConfig) {
        return "pl";
    };

    const { plButton, enButton, ruButton } = config.langConfig;

    if (enButton?.roleId && member.roles.cache.has(enButton.roleId)) return "en";
    if (ruButton?.roleId && member.roles.cache.has(ruButton.roleId)) return "ru";
    if (plButton?.roleId && member.roles.cache.has(plButton.roleId)) return "pl";

    return "pl";
};

const getInteractionLang = (interaction) => {
    if (!interaction) return "pl";
    if (interaction.member) return getMemberLang(interaction.member);

    return "pl";
};

const t = (langCode, key, placeholders = {}) => {
    const lang = allLangs[langCode] || allLangs.pl;
    const fallback = getByPath(allLangs.pl, key);
    const value = getByPath(lang, key);
    const text = typeof value === "string" ? value : fallback;

    if (typeof text !== "string") {
        return key;
    };

    return format(text, placeholders);
};

module.exports = { getMemberLang, getInteractionLang, t };