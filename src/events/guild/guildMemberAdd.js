const discord = require('discord.js');
const config = require('../../config.js');
const container = require('../../utils/containerUtils.js');

const inviteSchema = require('../../schema/inviteSchema.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports = {
    name: discord.Events.GuildMemberAdd,
    run: async (client, member) => {
        const joinChannel = member.guild.channels.cache.get(config.joinConfig.channelId);

        if (joinChannel) {
            const joinEmbed = new discord.EmbedBuilder({
                title: config.joinConfig.embed.title || null,
                description: config.joinConfig.embed.description.replace("{MEMBER}", "<@" + member.user.id + ">").replace("{GUILDCOUNT}", member.guild.memberCount).replace("{SERVER}", member.guild.name) || null,
                color: config.joinConfig.embed.color || null,
                image: { url: config.joinConfig.embed.image || null },
                thumbnail: { url: config.joinConfig.embed.thumbnail || null },
                footer: { text: config.joinConfig.embed.footer || null },
            });
    
            joinChannel.send(container.createEmbed(joinEmbed, [], {
                leadingContent: "<@" + member.user.id + ">",
                allowedMentions: { parse: [], users: [member.user.id] },
            }));
        };

        const guild = member.guild;
        const invites = await guild.invites.fetch().catch(() => null);

        if (invites) {
            const inviteCache = client.inviteCache || new Map();
            const newInviteCache = new Map();

            for (const invite of invites.values()) {
                newInviteCache.set(invite.code, invite.uses);
            };

            let inviterId = null;
            let usedInvite = null;

            for (const [code, cachedUses] of inviteCache.entries()) {
                const currentInvite = invites.get(code);

                if (currentInvite && currentInvite.uses > cachedUses) {
                    usedInvite = currentInvite;
                    inviterId = currentInvite.inviter?.id || null;

                    break;
                };
            };

            if (!inviterId) {
                const invitesArray = Array.from(invites.values());

                for (const invite of invitesArray) {
                    const cachedUses = inviteCache.get(invite.code) || 0;

                    if (invite.uses > cachedUses) {
                        inviterId = invite.inviter?.id || null;
                        usedInvite = invite;

                        break;
                    };
                };
            };

            client.inviteCache = newInviteCache;

            const inviteChannel = guild.channels.cache.get(config.inviteConfig.channelId);

            if (inviterId) {
                await inviteSchema.create({
                    inviterId: inviterId,
                    invitedUserId: member.user.id,
                    timestamp: Date.now(),
                }).catch(() => { });

                if (inviteChannel) {
                    const description = config.inviteConfig.inviteEmbed.description.replace("{INVITER}", "<@" + inviterId + ">").replace("{USER}", "<@" + member.user.id + ">").replace("{COUNT}", usedInvite.uses).replace("{COUNT_FORMATTED}", formatInvites(usedInvite.uses));

                    const inviteEmbed = new discord.EmbedBuilder({
                        title: config.inviteConfig.inviteEmbed.title || null,
                        description: description || null,
                        color: config.inviteConfig.inviteEmbed.color || null,
                        thumbnail: { url: config.inviteConfig.inviteEmbed.thumbnail || null },
                        footer: { text: config.inviteConfig.inviteEmbed.footer || null },
                        image: { url: config.inviteConfig.inviteEmbed.image || null },
                    });

                    await inviteChannel.send(container.createEmbed(inviteEmbed, []));
                };
            } else if (inviteChannel && config.inviteConfig.vanityCode) {
                const vanityUrl = ".gg/" + config.inviteConfig.vanityCode;
                const description = config.inviteConfig.vanityEmbed.description.replace("{USER}", "<@" + member.user.id + ">").replace("{VANITY}", vanityUrl);

                const inviteEmbed = new discord.EmbedBuilder({
                    title: config.inviteConfig.vanityEmbed.title || null,
                    description: description || null,
                    color: config.inviteConfig.vanityEmbed.color || null,
                    thumbnail: { url: config.inviteConfig.vanityEmbed.thumbnail || null },
                    footer: { text: config.inviteConfig.vanityEmbed.footer || null },
                    image: { url: config.inviteConfig.vanityEmbed.image || null },
                });

                await inviteChannel.send(container.createEmbed(inviteEmbed, []));
            };
        };
    },
};

const formatInvites = (count) => {
    const lastDigit = count % 10;
    const lastTwoDigits = count % 100;

    if (count === 1) {
        return "1 zaproszenie";
    } else if (lastTwoDigits >= 12 && lastTwoDigits <= 14) {
        return count + " zaproszeń";
    } else if (lastDigit >= 2 && lastDigit <= 4) {
        return count + " zaproszenia";
    } else {
        return count + " zaproszeń";
    };
};