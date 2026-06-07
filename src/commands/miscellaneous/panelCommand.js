const discord = require('discord.js');
const config = require('../../config');
const container = require('../../utils/containerUtils.js');
const { getInteractionLang, t } = require('../../utils/langUtils.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports.data = {
    name: "panel",
    description: "Ta komenda pozwala na wysyłanie wiadomości z danym panelem.",
    options: [
        {
            name: "channel",
            description: "Wprowadź kanał.",
            type: discord.ApplicationCommandOptionType.Channel,
            required: true,
        },
        {
            name: "type",
            description: "Wprowadź typ panelu.",
            type: discord.ApplicationCommandOptionType.String,
            choices: [
                {
                    name: "tickety",
                    value: "tickety",
                },
                {
                    name: "lang_panel",
                    value: "lang_panel",
                },
            ],
            required: true,
        },
    ],
    overridePermissions: [discord.PermissionFlagsBits.Administrator],
    permissions: [ "Administrator" ],
    cooldown: 5,
};

module.exports.run = async (client, interaction) => {
    const lang = getInteractionLang(interaction);
    
    const choiceInput = interaction.options.getString("type");
    const channelInput = interaction.options.getChannel("channel");

    if (choiceInput == "tickety") {
        const ticketEmbed = new discord.EmbedBuilder({
            title: config.embedConfig.ticketEmbed.title || null,
            description: config.embedConfig.ticketEmbed.description || null,
            color: config.embedConfig.ticketEmbed.color || null,
            image: { url: config.embedConfig.ticketEmbed.image || null },
            thumbnail: { url: config.embedConfig.ticketEmbed.thumbnail || null },
            footer: { text: config.embedConfig.ticketEmbed.footer || null },
        });

        const ticketSelectMenu = new discord.StringSelectMenuBuilder({
            custom_id: "ticket_select_menu",
            placeholder: t(lang, "ticket.select_placeholder"),
            options: config.ticketConfig.map((option) => ({
                label: option.name,
                description: option.description ? option.description : null,
                value: option.id,
                emoji: option.emoji ? option.emoji : null,
            })),
        });

        const selectMenuActionRow = new discord.ActionRowBuilder({
            components: [ticketSelectMenu],
        });

        if (channelInput != null) {
            channelInput.send(container.createEmbed(ticketEmbed, [selectMenuActionRow]));
        };

        return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "ticket.panel_sent"),
            ephemeral: true
        });
    } else if (choiceInput == "lang_panel") {
        const panelEmbed = new discord.EmbedBuilder({
            title: config.langConfig.panelEmbed.title || null,
            description: config.langConfig.panelEmbed.description || null,
            color: config.langConfig.panelEmbed.color || null,
            image: { url: config.langConfig.panelEmbed.image || null },
            thumbnail: { url: config.langConfig.panelEmbed.thumbnail || null },
            footer: { text: config.langConfig.panelEmbed.footer || null },
        });

        const plButton = new discord.ButtonBuilder({
            custom_id: "lang_set_pl",
            style: discord.ButtonStyle.Secondary,
            label: config.langConfig.plButton.name || "🇵🇱 PL",
            emoji: config.langConfig.plButton.emoji ? config.langConfig.plButton.emoji : null,
        });

        const enButton = new discord.ButtonBuilder({
            custom_id: "lang_set_en",
            style: discord.ButtonStyle.Secondary,
            label: config.langConfig.enButton.name || "🇬🇧 EN",
            emoji: config.langConfig.enButton.emoji ? config.langConfig.enButton.emoji : null,
        });

        const ruButton = new discord.ButtonBuilder({
            custom_id: "lang_set_ru",
            style: discord.ButtonStyle.Secondary,
            label: config.langConfig.ruButton.name || "🇷🇺 RU",
            emoji: config.langConfig.ruButton.emoji ? config.langConfig.ruButton.emoji : null,
        });

        const actionRow = new discord.ActionRowBuilder({
            components: [plButton, enButton, ruButton],
        });

        if (channelInput != null) {
            channelInput.send(container.createEmbed(panelEmbed, [actionRow]));
        };

        return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "lang.panel_sent"),
            ephemeral: true
        });
    };
};