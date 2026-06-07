const config = require('../../config.js');
const discord = require('discord.js');
const container = require('../../utils/containerUtils.js');
const { Text, TextInput } = require('../../utils/textUtils.js');
const { getInteractionLang, t } = require('../../utils/langUtils.js');

const giveawaySchema = require('../../schema/giveawaySchema.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports.data = {
    name: "giveaway",
    description: "Ta komenda pozwala na zarządzanie konkursami na danym serwerze.",
    options: [
        {
            name: "start",
            description: "Ta komenda pozwala na rozpoczęcie konkursu.",
            type: discord.ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "channel",
                    description: "Wprowadź kanał.",
                    type: discord.ApplicationCommandOptionType.Channel,
                    required: true,
                },
                {
                    name: "duration",
                    description: "Wprowadź czas.",
                    type: discord.ApplicationCommandOptionType.String,
                    required: true,
                },
                {
                    name: "winners",
                    description: "Wprowadź ilość zwycięzców.",
                    type: discord.ApplicationCommandOptionType.String,
                    required: true,
                },
                {
                    name: "prize",
                    description: "Wprowadź nagrodę.",
                    type: discord.ApplicationCommandOptionType.String,
                    required: true,
                },
            ],
        },
        {
            name: "reroll",
            description: "Ta komenda pozwala na losowanie ponownie zwycięzcę konkursu.",
            type: discord.ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "message_id",
                    description: "Wprowadź ID wiadomości.",
                    type: discord.ApplicationCommandOptionType.String,
                    required: true,
                },
            ],
        },
        {
            name: "end",
            description: "Ta komenda pozwala na zakończenie konkursu.",
            type: discord.ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "message_id",
                    description: "Wprowadź ID wiadomości.",
                    type: discord.ApplicationCommandOptionType.String,
                    required: true,
                },
            ],
        },
    ],
    overridePermissions: [discord.PermissionFlagsBits.Administrator],
    permissions: [],
    cooldown: 3,
};

module.exports.run = async (client, interaction) => {
    const lang = getInteractionLang(interaction);

    const commandInput = interaction.options.getSubcommand();

    const channelInput = interaction.options.getChannel("channel");
    let durationInput = interaction.options.getString("duration");
    const winnersInput = interaction.options.getString("winners");
    const prizeInput = interaction.options.getString("prize");
    const giveawayIdInput = interaction.options.getString("message_id");

    if (commandInput == "start") {
        if (!channelInput) return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "giveaway.channel_not_found"),
            ephemeral: true
        });

        durationInput = durationInput.toLowerCase();

        if (durationInput.endsWith("s")) {
            durationInput = Number(durationInput.split("s")[0]) * 1000;
        } else if (durationInput.endsWith("m")) {
            durationInput = Number(durationInput.split("m")[0]) * 60000;
        } else if (durationInput.endsWith("h")) {
            durationInput = Number(durationInput.split("h")[0]) * 3600000;
        } else if (durationInput.endsWith("d")) {
            durationInput = Number(durationInput.split("d")[0]) * 86400000;
        } else {
            return interaction.reply({
                content: config.botConfig.commandPrefix + t(lang, "giveaway.invalid_duration"),
                ephemeral: true
            });
        };

        const winnersCount = Number(winnersInput);

        if (isNaN(winnersCount) || winnersCount < 1) {
            return interaction.reply({
                content: config.botConfig.commandPrefix + t(lang, "giveaway.invalid_winners"),
                ephemeral: true
            });
        };

        const timeUntilEnd = Date.parse(new Date(new Date().getTime() + durationInput)) / 1000;

        const baseDescription = config.giveawayConfig.mainEmbed.description
            ? config.giveawayConfig.mainEmbed.description
                .replace("{USER}", "<@" + interaction.user.id + ">")
                .replace("{TIME}", "<t:" + timeUntilEnd + ":R>")
                .replace("{PRIZE}", prizeInput)
                .replace("{WINNERS}", winnersInput)
            : null;

        const embedDescription = (baseDescription || "") + "\n> - Uczestniczy: **" + formatParticipants(0) + ".**";
        const votesLabel = config.giveawayConfig.button.name.replace("{VOTES}", "0");

        const giveawayEmbed = new discord.EmbedBuilder({
            title: config.giveawayConfig.mainEmbed.title || null,
            description: embedDescription || null,
            color: config.giveawayConfig.mainEmbed.color || null,
            image: { url: config.giveawayConfig.mainEmbed.image || null },
            thumbnail: { url: config.giveawayConfig.mainEmbed.thumbnail || null },
            footer: { text: config.giveawayConfig.mainEmbed.footer || null },
        });

        const joinGiveawayButton = new discord.ButtonBuilder({
            style: discord.ButtonStyle.Secondary,
            label: votesLabel,
            emoji: config.giveawayConfig.button.emoji || null,
            custom_id: "join_giveaway",
        });

        const checkParticipantsButton = new discord.ButtonBuilder({
            style: discord.ButtonStyle.Secondary,
            label: config.giveawayConfig.checkButton.name,
            emoji: config.giveawayConfig.checkButton.emoji || null,
            custom_id: "giveaway_check",
        });

        const actionRow = new discord.ActionRowBuilder({
            components: [joinGiveawayButton, checkParticipantsButton],
        });

        channelInput.send(container.createEmbed(giveawayEmbed, [actionRow])).then(async (msg) => {
            const newGiveaway = new giveawaySchema({
                guildId: interaction.guild.id,
                channelId: channelInput.id,
                messageId: msg.id,
                hostId: interaction.user.id,
                winnersSize: winnersInput,
                endsAtDate: new Date().getTime() + durationInput,
                prize: prizeInput,
                ended: false,
                members: [],
            });

            await newGiveaway.save();

            return interaction.reply({
                content: config.botConfig.commandPrefix + t(lang, "giveaway.started", {
                    CHANNEL: new Text(TextInput.CHANNEL_MENTION, channelInput.id),
                }),
                ephemeral: true
            });
        });
    } else if (commandInput == "reroll") {
        const giveaway = await giveawaySchema.findOne({ guildId: interaction.guild.id, messageId: giveawayIdInput });

        if (!giveaway) return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "giveaway.not_found"),
            ephemeral: true
        });

        if (giveaway.ended == false) return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "giveaway.not_ended_yet"),
            ephemeral: true
        });

        giveaway.ended = false;
        
        await giveaway.save();

        return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "giveaway.rerolled"),
            ephemeral: true
        });
    } else if (commandInput == "end") {
        const giveaway = await giveawaySchema.findOne({ guildId: interaction.guild.id, messageId: giveawayIdInput });

        if (!giveaway) return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "giveaway.not_found"),
            ephemeral: true
        });

        if (giveaway.ended == true) return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "giveaway.already_ended"),
            ephemeral: true
        });

        giveaway.endsAtDate = 0;

        await giveaway.save();

        return interaction.reply({
            content: config.botConfig.commandPrefix + t(lang, "giveaway.ended"),
            ephemeral: true
        });
    };
};

const formatParticipants = (count) => {
    if (count === 1) return "1 osoba";

    const lastDigit = count % 10;
    const lastTwoDigits = count % 100;

    if (lastDigit >= 2 && lastDigit <= 4 && !(lastTwoDigits >= 12 && lastTwoDigits <= 14)) {
        return count + " osoby";
    };

    return count + " osób";
};