const discord = require('discord.js');
const config = require("../../config.js");
const logger = require('../../utils/consoleLogger.js');
const container = require('../../utils/containerUtils.js');
const { Text, TextInput } = require('../../utils/textUtils.js');
const { getInteractionLang, t } = require('../../utils/langUtils.js');

const { createTranscript } = require("better-transcripts");

const giveawaySchema = require('../../schema/giveawaySchema.js');
const userPermissionsSchema = require('../../schema/userPermissionsSchema.js');
const groupPermissionsSchema = require('../../schema/groupPermissionsSchema.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports = {
    name: discord.Events.InteractionCreate,
    run: async (client, interaction) => {
        if (interaction.isChatInputCommand()) {
            const lang = getInteractionLang(interaction);

            const commandInfo = client.commands.get(interaction.commandName);

            if (!commandInfo) return;

            logger.info("Użytkownik " + interaction.user.username.toUpperCase() + " użył komendy /" + commandInfo.name.toUpperCase());

            if (interaction.channel.type === "dm" || !interaction.guild) return;

            const getCooldown = client.cooldowns.get(`${interaction.user.id}_${interaction.commandName}`) || 0;

            if (Date.now() - getCooldown < commandInfo.cooldown * 1000) {
                const timeLeft = Math.round((commandInfo.cooldown * 1000 - (Date.now() - getCooldown)) / 1000);

                let formattedTime;

                switch (timeLeft) {
                    case 1:
                        formattedTime = " sekundę";
                        break;

                    case 2:
                    case 3:
                    case 4:
                        formattedTime = " sekundy";
                        break;

                    default:
                        formattedTime = " sekund";
                        break;
                };

                return interaction.reply({
                    content: config.botConfig.commandPrefix + t(lang, "interaction.cooldown", {
                        TIME: timeLeft + formattedTime,
                    }),
                    ephemeral: true
                });
            };

            if (commandInfo.overridePermissions && commandInfo.overridePermissions.length > 0) {
                const userPermissions = interaction.member.permissions;
                const requiredPermissions = commandInfo.overridePermissions;

                for (const permission of requiredPermissions) {
                    if (!userPermissions.has(permission)) {
                        return interaction.reply({
                            content: config.botConfig.commandPrefix + t(lang, "interaction.missing_permission", {
                                PERMISSIONS: new Text(TextInput.BOLD, permission),
                            }),
                            ephemeral: true
                        });
                    };
                };
            } else {
                if (commandInfo.permissions && commandInfo.permissions.length > 0) {
                    const requiredPermissions = commandInfo.permissions;

                    let hasPermission = false;

                    const userPermissions = await userPermissionsSchema.findOne({
                        guildId: interaction.guild.id,
                        userId: interaction.user.id
                    });

                    if (userPermissions && requiredPermissions.some(perm => userPermissions.permissions.includes(perm) || userPermissions.permissions.includes(config.botConfig.permissionsPrefix + "*"))) {
                        hasPermission = true;
                    };

                    if (!hasPermission) {
                        const roles = interaction.member.roles.cache;
                        const missingPermissions = [];

                        for (let [roleId, _] of roles) {
                            const groupPermissions = await groupPermissionsSchema.findOne({ guildId: interaction.guild.id, roleId: roleId });

                            if (groupPermissions && requiredPermissions.some(perm => groupPermissions.permissions.includes(perm) || groupPermissions.permissions.includes(config.botConfig.permissionsPrefix + "*"))) {
                                hasPermission = true;

                                break;
                            };
                        };

                        if (!hasPermission) {
                            for (const perm of requiredPermissions) {
                                if (!(userPermissions && userPermissions.permissions && userPermissions.permissions.includes(perm))) {
                                    missingPermissions.push(perm);
                                };
                            };

                            if (missingPermissions.length > 0) {
                                return interaction.reply({
                                    content: config.botConfig.commandPrefix + t(lang, "interaction.missing_permission", {
                                        PERMISSIONS: missingPermissions.join(", "),
                                    }),
                                    ephemeral: true,
                                });
                            };
                        };
                    };
                };
            };

            client.cooldowns.set(`${interaction.user.id}_${interaction.commandName}`, Date.now() + (commandInfo.cooldown || 0));

            try {
                await commandInfo.run(client, interaction);
            } catch (error) {
                console.log(error);
            };
        };

        if (interaction.isStringSelectMenu()) {
            const customId = interaction.customId;

            const lang = getInteractionLang(interaction);

            if (customId == "ticket_select_menu") {
                const userTickets = interaction.guild.channels.cache.filter((channel) => channel.topic === interaction.user.id);

                if (userTickets.size >= 2) {
                    return interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "ticket.too_many_open"),
                        ephemeral: true
                    });
                };

                const selectedOption = interaction.values[0];
                const ticketConfig = config.ticketConfig.find((ticket) => ticket.id === selectedOption);

                if (!ticketConfig) return;

                const modalConfig = ticketConfig.modalConfig;

                if (!Array.isArray(modalConfig) || modalConfig.length === 0) {
                    return interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "ticket.open_error"),
                        ephemeral: true
                    });
                };

                const ticketModal = new discord.ModalBuilder({
                    custom_id: "ticket_modal_" + ticketConfig.id,
                    title: t(lang, "ticket.modal_title"),
                });

                for (const modal of modalConfig) {
                    ticketModal.addComponents(
                        new discord.ActionRowBuilder({
                            components: [
                                new discord.TextInputBuilder({
                                    style: modal.type === "SHORT" ? discord.TextInputStyle.Short : discord.TextInputStyle.Paragraph,
                                    label: modal.label,
                                    placeholder: modal.placeholder,
                                    custom_id: String(modal.id),
                                    required: true,
                                }),
                            ],
                        }),
                    );
                };

                await interaction.message.edit({ components: interaction.message.components }).catch(() => { });

                return interaction.showModal(ticketModal);
            };
        };

        if (interaction.isModalSubmit()) {
            const customId = interaction.customId;

            const lang = getInteractionLang(interaction);

            if (customId.startsWith("ticket_modal_")) {
                await interaction.deferReply({ ephemeral: true });

                const ticketId = customId.split("_")[2];
                const ticketConfig = config.ticketConfig.find((ticket) => ticket.id === ticketId);

                if (!ticketConfig) {
                    return interaction.editReply({
                        content: config.botConfig.commandPrefix + t(lang, "ticket.open_error"),
                    });
                };

                const permissionOverwrites = [
                    {
                        id: interaction.guild.roles.everyone.id,
                        deny: [discord.PermissionFlagsBits.ViewChannel],
                    },
                    {
                        id: interaction.user.id,
                        allow: [discord.PermissionFlagsBits.ViewChannel, discord.PermissionFlagsBits.SendMessages, discord.PermissionFlagsBits.AttachFiles, discord.PermissionFlagsBits.ReadMessageHistory],
                    },
                ];

                if (ticketConfig.roleId) {
                    permissionOverwrites.push({
                        id: ticketConfig.roleId,
                        allow: [discord.PermissionFlagsBits.ViewChannel, discord.PermissionFlagsBits.SendMessages, discord.PermissionFlagsBits.AttachFiles, discord.PermissionFlagsBits.ReadMessageHistory],
                    });
                };

                const ticketName = ticketConfig.channelName.replace("{USER}", interaction.user.username);
                
                const ticketChannel = await interaction.guild.channels.create({
                    name: ticketName,
                    type: discord.ChannelType.GuildText,
                    parent: ticketConfig.categoryId || null,
                    topic: interaction.user.id,
                    permissionOverwrites: permissionOverwrites,
                });

                const closeButton = new discord.ButtonBuilder({
                    custom_id: "close_button",
                    label: "❌",
                    style: discord.ButtonStyle.Secondary,
                });

                const buttonActionRow = new discord.ActionRowBuilder({
                    components: [closeButton],
                });

                const modalValues = {};

                for (const modal of ticketConfig.modalConfig || []) {
                    modalValues[String(modal.id)] = "Brak";
                };

                for (const modal of ticketConfig.modalConfig || []) {
                    try {
                        modalValues[String(modal.id)] = interaction.fields.getTextInputValue(String(modal.id)) || "Brak";
                    } catch (error) {
                        modalValues[String(modal.id)] = "Brak";
                    };
                };

                let ticketDescription = ticketConfig.ticketEmbed.description || "";

                ticketDescription = ticketDescription
                    .replace("{USER}", "<@" + interaction.user.id + ">")
                    .replace("{USERNAME}", interaction.user.username)
                    .replace("{USERID}", interaction.user.id)
                    .replace("{CATEGORY}", ticketConfig.name);

                for (let i = 1; i <= 5; i++) {
                    ticketDescription = ticketDescription.replace("{" + i + "}", modalValues[String(i)] || "Brak");
                };

                const ticketEmbed = new discord.EmbedBuilder({
                    title: ticketConfig.ticketEmbed.title || null,
                    description: ticketDescription || null,
                    color: ticketConfig.ticketEmbed.color || null,
                    image: { url: ticketConfig.ticketEmbed.image || null },
                    thumbnail: { url: ticketConfig.ticketEmbed.thumbnail || null },
                    footer: { text: ticketConfig.ticketEmbed.footer || null },
                });

                const ticketExtra = {};

                if (ticketConfig.roleId) {
                    ticketExtra.leadingContent = "<@&" + ticketConfig.roleId + ">";
                    ticketExtra.allowedMentions = { parse: [], roles: [ticketConfig.roleId] };
                };

                ticketChannel.send(container.createEmbed(ticketEmbed, [buttonActionRow], ticketExtra));

                return interaction.editReply({
                    content: config.botConfig.commandPrefix + t(lang, "ticket.opened", {
                        CHANNEL: new Text(TextInput.CHANNEL_MENTION, ticketChannel.id),
                    }),
                });
            };
        };

        if (interaction.isButton()) {
            const customId = interaction.customId;

            const lang = getInteractionLang(interaction);

            if (customId === "lang_set_pl" || customId === "lang_set_en" || customId === "lang_set_ru") {
                const selectedLang = customId.split("_")[2];
                const selectedConfig = config.langConfig[selectedLang + "Button"];
                
                const allRoleIds = [
                    config.langConfig.plButton.roleId,
                    config.langConfig.enButton.roleId,
                    config.langConfig.ruButton.roleId,
                ].filter((id) => id);

                if (!selectedConfig || !selectedConfig.roleId) {
                    return interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "lang.role_not_configured"),
                        ephemeral: true,
                    });
                };

                for (const roleId of allRoleIds) {
                    if (roleId !== selectedConfig.roleId && interaction.member.roles.cache.has(roleId)) {
                        await interaction.member.roles.remove(roleId).catch(() => { });
                    };
                };

                if (!interaction.member.roles.cache.has(selectedConfig.roleId)) {
                    await interaction.member.roles.add(selectedConfig.roleId).catch(() => { });
                };

                return interaction.reply({
                    content: config.botConfig.commandPrefix + t(selectedLang, "lang.updated", {
                        LANG: selectedLang.toUpperCase(),
                    }),
                    ephemeral: true,
                });
            };

            if (customId == "close_button") {
                await interaction.deferReply({ ephemeral: true });

                const channel = interaction.channel;
                const transcriptChannel = interaction.guild.channels.cache.get(config.ticketSettings.transcriptId);

                if (!transcriptChannel) {
                    return interaction.editReply({
                        content: config.botConfig.commandPrefix + t(lang, "ticket.transcript_channel_missing"),
                    });
                };

                const transcriptAttachment = await createTranscript(channel, {
                    limit: -1,
                });

                const ticketOwnerId = channel.topic;
                const ticketUser = ticketOwnerId ? interaction.guild.members.cache.get(ticketOwnerId) : null;
                const ownerMention = ticketUser ? "<@" + ticketUser.id + ">" : (ticketOwnerId ? "<@" + ticketOwnerId + ">" : "unknown");
                const ownerId = ticketUser ? ticketUser.id : (ticketOwnerId || "unknown");
                const ownerName = ticketUser ? ticketUser.user.username : "Unknown";

                const transcriptDescription = (config.embedConfig.transcriptEmbed.description || "")
                    .replace(/{OWNER}/g, ownerMention)
                    .replace(/{OWNERNAME}/g, ownerName)
                    .replace(/{OWNERID}/g, ownerId)
                    .replace(/{CLOSEDBY}/g, "<@" + interaction.user.id + ">");

                const transcriptEmbed = new discord.EmbedBuilder({
                    title: config.embedConfig.transcriptEmbed.title || null,
                    description: transcriptDescription || null,
                    color: config.embedConfig.transcriptEmbed.color || null,
                    image: { url: config.embedConfig.transcriptEmbed.image || null },
                    thumbnail: { url: config.embedConfig.transcriptEmbed.thumbnail || null },
                    footer: { text: config.embedConfig.transcriptEmbed.footer || null },
                });

                await transcriptChannel.send({
                    ...container.createEmbed(transcriptEmbed, []),
                    files: [transcriptAttachment],
                });

                if (ticketUser) {
                    const closeEmbed = new discord.EmbedBuilder({
                        title: config.embedConfig.closeEmbed.title || null,
                        description: config.embedConfig.closeEmbed.description || null,
                        color: config.embedConfig.closeEmbed.color || null,
                        image: { url: config.embedConfig.closeEmbed.image || null },
                        thumbnail: { url: config.embedConfig.closeEmbed.thumbnail || null },
                        footer: { text: config.embedConfig.closeEmbed.footer || null },
                    });

                    ticketUser.send(container.createEmbed(closeEmbed, [])).catch(() => { });
                };

                setTimeout(() => {
                    channel.delete().catch(() => { });
                }, 3000);

                return interaction.editReply({
                    content: config.botConfig.commandPrefix + t(lang, "ticket.closed"),
                    components: [],
                });
            };

            if (customId == "join_giveaway") {
                const giveaway = await giveawaySchema.findOne({ guildId: interaction.guild.id, messageId: interaction.message.id });

                if (!giveaway || giveaway.ended == true) {
                    return interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "giveaway.cannot_join_ended"),
                        ephemeral: true
                    });
                };

                if (giveaway.members.includes(interaction.user.id)) {
                    giveaway.members.splice(giveaway.members.indexOf(interaction.user.id), 1);

                    await giveaway.save();

                    return interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "giveaway.left"),
                        ephemeral: true
                    });
                } else {
                    giveaway.members.push(interaction.user.id);

                    await giveaway.save();

                    await interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "giveaway.joined"),
                        ephemeral: true
                    });
                };

                return;
            } else if (customId == "giveaway_check") {
                await interaction.deferReply({ ephemeral: true });

                const giveawayData = await giveawaySchema.findOne({ messageId: interaction.message.id });

                if (!giveawayData) {
                    return interaction.editReply({
                        content: config.botConfig.commandPrefix + t(lang, "giveaway.participants_not_found"),
                    });
                };

                const participants = giveawayData.members || [];

                if (participants.length === 0) {
                    return interaction.editReply({
                        content: config.botConfig.commandPrefix + t(lang, "giveaway.no_participants"),
                    });
                };

                const itemsPerPage = 10;
                const totalPages = Math.ceil(participants.length / itemsPerPage);
                let currentPage = 1;

                const generateEmbed = (page) => {
                    const startIndex = (page - 1) * itemsPerPage;
                    const endIndex = startIndex + itemsPerPage;
                    const pageData = participants.slice(startIndex, endIndex);

                    let participantsDescription = "";

                    pageData.forEach((participantId, index) => {
                        const globalIndex = startIndex + index;

                        participantsDescription += "> " + (globalIndex + 1) + ". <@" + participantId + ">\n";
                    });

                    const description = t(lang, "giveaway.participants_description")
                        .replace("{PARTICIPANTS}", participantsDescription.trimEnd());

                    return new discord.EmbedBuilder({
                        description: description || null,
                        color: config.giveawayConfig.participantsEmbed.color || null,
                    });
                };

                const generateComponents = (page) => {
                    const prevButton = new discord.ButtonBuilder({
                        customId: "giveaway_check_prev_" + interaction.message.id,
                        label: "<",
                        style: discord.ButtonStyle.Secondary,
                        disabled: page === 1,
                    });

                    const statusButton = new discord.ButtonBuilder({
                        customId: "giveaway_check_status_" + interaction.message.id,
                        label: page + " / " + totalPages,
                        style: discord.ButtonStyle.Secondary,
                        disabled: true,
                    });

                    const nextButton = new discord.ButtonBuilder({
                        customId: "giveaway_check_next_" + interaction.message.id,
                        label: ">",
                        style: discord.ButtonStyle.Secondary,
                        disabled: page === totalPages,
                    });

                    return new discord.ActionRowBuilder({
                        components: [prevButton, statusButton, nextButton],
                    });
                };

                const reply = await interaction.editReply(container.createEmbed(generateEmbed(currentPage), [generateComponents(currentPage)]));

                const collector = reply.createMessageComponentCollector({
                    filter: (i) => i.user.id === interaction.user.id,
                    time: 300000,
                });

                collector.on("collect", async (i) => {
                    if (i.customId === "giveaway_check_prev_" + interaction.message.id) {
                        if (currentPage > 1) {
                            currentPage--;
                        };
                    } else if (i.customId === "giveaway_check_next_" + interaction.message.id) {
                        if (currentPage < totalPages) {
                            currentPage++;
                        };
                    } else {
                        return i.deferUpdate();
                    };

                    await i.update(container.createEmbed(generateEmbed(currentPage), [generateComponents(currentPage)]));
                });

                collector.on("end", async () => {
                    await interaction.editReply({
                        content: config.botConfig.commandPrefix + t(lang, "giveaway.participants_timeout"),
                        embeds: [],
                        components: [],
                    }).catch(() => { });
                });
            };
        };
    },
};