const discord = require('discord.js');
const logger = require('../../utils/consoleLogger.js');
const config = require('../../config.js');
const container = require('../../utils/containerUtils.js');

const giveawaySchema = require('../../schema/giveawaySchema.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports = {
    name: discord.Events.ClientReady,
    run: async (client) => {
        logger.good("Pomyślnie nawiązano połączenie z API i zalogowano jako: " + client.user.username);

        updateGiveaways(client);
        updateInvites(client);
        updateActivity(client);
    },
};

const updateActivity = async (client) => {
    let activityType;

    if (config.botConfig.activity.type === "WATCHING") {
        activityType = discord.ActivityType.Watching;
    } else if (config.botConfig.activity.type === "LISTENING") {
        activityType = discord.ActivityType.Listening;
    } else if (config.botConfig.activity.type === "PLAYING") {
        activityType = discord.ActivityType.Playing;
    };

    client.user.setPresence({
        status: "dnd",
        activities: [
            {
                name: config.botConfig.activity.name,
                type: activityType,
            },
        ],
    });
};

const updateInvites = async (client) => {
    for (const guild of client.guilds.cache.values()) {
        try {
            const invites = await guild.invites.fetch();

            for (const invite of invites.values()) {
                client.inviteCache.set(invite.code, invite.uses);
            };
        } catch (error) {
            continue;
        };
    };
};

const updateGiveaways = async (client) => {
    setInterval(async () => {
        const giveaways = await giveawaySchema.find({ ended: false });

        if (giveaways.length <= 0) return;

        for (const giveaway of giveaways) {
            if (new Date().getTime() > giveaway.endsAtDate && giveaway.ended == false) {
                const giveawayChannel = client.channels.cache.get(giveaway.channelId);
                const winners = [];

                if (giveawayChannel) {
                    let winnersCount = Math.min(giveaway.members.length, parseInt(giveaway.winnersSize) || 1);

                    if (winnersCount > 0) {
                        for (let i = 0; i < winnersCount; i++) {
                            const winnerIndex = Math.floor(Math.random() * giveaway.members.length);

                            winners.push("<@" + giveaway.members[winnerIndex] + ">");
                        };
                    };
                };

                let endedGiveawayMessage;

                try {
                    endedGiveawayMessage = await giveawayChannel.messages.fetch(giveaway.messageId);
                } catch (error) {
                    await giveawaySchema.findOneAndDelete({ messageId: giveaway.messageId });

                    continue;
                };

                if (!endedGiveawayMessage.deleted) {
                    const endedVotesLabel = config.giveawayConfig.button.ended_name.replace("{VOTES}", Array.isArray(giveaway.members) ? giveaway.members.length : 0);

                    const actionRow = new discord.ActionRowBuilder({
                        components: [
                            new discord.ButtonBuilder({
                                customId: 'join_giveaway',
                                label: endedVotesLabel,
                                emoji: config.giveawayConfig.button.ended_emoji || null,
                                style: discord.ButtonStyle.Secondary,
                                disabled: true,
                            }),

                            new discord.ButtonBuilder({
                                customId: 'giveaway_check',
                                label: config.giveawayConfig.checkButton.ended_name,
                                emoji: config.giveawayConfig.checkButton.ended_emoji || null,
                                style: discord.ButtonStyle.Secondary,
                            }),
                        ],
                    });

                    const endedEmbed = new discord.EmbedBuilder({
                        title: config.giveawayConfig.endedEmbed.title || null,
                        description: config.giveawayConfig.endedEmbed.description
                            ? config.giveawayConfig.endedEmbed.description
                                .replace("{USER}", "<@" + giveaway.hostId + ">")
                                .replace("{PRIZE}", giveaway.prize)
                                .replace("{WINNERS}", winners.length > 0 ? winners.join(", ") : "Brak")
                            : null,
                        color: config.giveawayConfig.endedEmbed.color || null,
                        image: { url: config.giveawayConfig.endedEmbed.image || null },
                        thumbnail: { url: config.giveawayConfig.endedEmbed.thumbnail || null },
                        footer: { text: config.giveawayConfig.endedEmbed.footer || null },
                    });

                    endedGiveawayMessage.edit(container.createEmbed(endedEmbed, [actionRow]));
                } else {
                    await giveawaySchema.findOneAndDelete({ messageId: giveaway.messageId });
                };

                await giveawaySchema.findOneAndUpdate({ messageId: giveaway.messageId }, { ended: true });

                continue;
            };

            const giveawayChannel = client.channels.cache.get(giveaway.channelId);

            if (!giveawayChannel) {
                continue;
            };

            let giveawayMessage;

            try {
                giveawayMessage = await giveawayChannel.messages.fetch(giveaway.messageId);
            } catch (error) {
                await giveawaySchema.findOneAndDelete({ messageId: giveaway.messageId });

                continue;
            };

            if (!giveawayMessage || giveawayMessage.deleted) {
                await giveawaySchema.findOneAndDelete({ messageId: giveaway.messageId });

                continue;
            };

            const timeUntilEnd = Math.floor(Number(giveaway.endsAtDate) / 1000);
            const participantsCount = Array.isArray(giveaway.members) ? giveaway.members.length : 0;
            const participantsLabel = formatParticipants(participantsCount);
            const activeVotesLabel = config.giveawayConfig.button.name.replace("{VOTES}", participantsCount);

            const activeDescription = config.giveawayConfig.mainEmbed.description
                ? config.giveawayConfig.mainEmbed.description
                    .replace("{USER}", "<@" + giveaway.hostId + ">")
                    .replace("{TIME}", "<t:" + timeUntilEnd + ":R>")
                    .replace("{PRIZE}", giveaway.prize)
                    .replace("{WINNERS}", giveaway.winnersSize)
                : null;

            const activeEmbed = new discord.EmbedBuilder({
                title: config.giveawayConfig.mainEmbed.title || null,
                description: (activeDescription || "") + "\n> - Uczestniczy: **" + participantsLabel + ".**",
                color: config.giveawayConfig.mainEmbed.color || null,
                image: { url: config.giveawayConfig.mainEmbed.image || null },
                thumbnail: { url: config.giveawayConfig.mainEmbed.thumbnail || null },
                footer: { text: config.giveawayConfig.mainEmbed.footer || null },
            });

            const activeActionRow = new discord.ActionRowBuilder({
                components: [
                    new discord.ButtonBuilder({
                        customId: 'join_giveaway',
                        label: activeVotesLabel,
                        emoji: config.giveawayConfig.button.emoji || null,
                        style: discord.ButtonStyle.Secondary,
                    }),

                    new discord.ButtonBuilder({
                        customId: 'giveaway_check',
                        label: config.giveawayConfig.checkButton.name,
                        emoji: config.giveawayConfig.checkButton.emoji || null,
                        style: discord.ButtonStyle.Secondary,
                    }),
                ],
            });

            await giveawayMessage.edit(container.createEmbed(activeEmbed, [activeActionRow])).catch(() => { });
        };
    }, 60000);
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