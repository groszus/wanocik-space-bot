const discord = require('discord.js');
const config = require('../../config.js');
const container = require('../../utils/containerUtils.js');
const { getInteractionLang, t } = require('../../utils/langUtils.js');

const inviteSchema = require('../../schema/inviteSchema.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports.data = {
    name: "zaproszenia",
    description: "Ta komenda pozwala na wyświetlenie statystyk zaproszeń użytkownika.",
    options: [
        {
            name: "user",
            description: "Wprowadź użytkownika.",
            type: discord.ApplicationCommandOptionType.User,
            required: false,
        },
    ],
    overridePermissions: [],
    permissions: [],
    cooldown: 3,
};

module.exports.run = async (client, interaction) => {
    const lang = getInteractionLang(interaction);
    
    const targetUser = interaction.options.getUser("user") || interaction.user;
    const targetMember = interaction.guild.members.cache.get(targetUser.id);

    if (!targetMember) {
        return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "invites.user_not_found"),
            ephemeral: true,
        });
    };

    const allInvites = await inviteSchema.find({ inviterId: targetUser.id });
    const totalCount = allInvites.length;

    const description = t(lang, "invites.command_description", {
        USER: "<@" + targetUser.id + ">",
        COUNT: totalCount,
    });

    const zaproszeniaEmbed = new discord.EmbedBuilder({
        title: config.inviteConfig.commandEmbed.title || null,
        description: description || null,
        color: config.inviteConfig.commandEmbed.color || null,
        thumbnail: { url: config.inviteConfig.commandEmbed.thumbnail || null },
        footer: { text: config.inviteConfig.commandEmbed.footer || null },
        image: { url: config.inviteConfig.commandEmbed.image || null },
    });

    return interaction.reply(container.createEmbed(zaproszeniaEmbed, []));
};