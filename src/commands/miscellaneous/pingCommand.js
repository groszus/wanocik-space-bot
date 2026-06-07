const config = require('../../config.js');
const { Text, TextInput } = require('../../utils/textUtils.js');
const { getInteractionLang, t } = require('../../utils/langUtils.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports.data = {
    name: "ping",
    description: "Ta komenda pozwala na sprawdzenie opóźnienia aplikacji.",
    overridePermissions: [],
    permissions: [],
    cooldown: 5,
};

module.exports.run = async (client, interaction) => {
    const lang = getInteractionLang(interaction);

    const pingingMessage = await interaction.reply({
        content: t(lang, "ping.pinging"),
        fetchReply: true,
        ephemeral: true,
    });

    return interaction.editReply({ 
        content: config.botConfig.commandPrefix + t(lang, "ping.latency", {
            LATENCY: new Text(TextInput.BOLD, (pingingMessage.createdTimestamp - interaction.createdTimestamp) + "ms"),
        }),
    });
};