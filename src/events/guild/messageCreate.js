const discord = require('discord.js');
const config = require('../../config.js');
const container = require('../../utils/containerUtils.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports = {
    name: discord.Events.MessageCreate,
    run: async (client, message) => {
        if (message.author.bot || !message.guild) return;

        if (config.suggestionConfig.channelId && message.channel.id === config.suggestionConfig.channelId) {
            const suggestionChannel = message.guild.channels.cache.get(config.suggestionConfig.channelId);

            if (!suggestionChannel) return;
    
            const suggestionEmbed = new discord.EmbedBuilder({
                title: config.suggestionConfig.suggestionEmbed.title || null,
                description: config.suggestionConfig.suggestionEmbed.description.replace("{USER}", "<@" + message.author.id + ">").replace("{SUGGESTION}", message.content || "-") || null,
                color: config.suggestionConfig.suggestionEmbed.color || null,
                thumbnail: { url: config.suggestionConfig.suggestionEmbed.thumbnail || null },
                footer: { text: config.suggestionConfig.suggestionEmbed.footer || null },
                image: { url: config.suggestionConfig.suggestionEmbed.image || null },
            });
    
            await suggestionChannel.send(container.createEmbed(suggestionEmbed)).then(async (suggestionMessage) => {
                await suggestionMessage.react(config.suggestionConfig.yes_emoji).catch(() => { });
                await suggestionMessage.react(config.suggestionConfig.no_emoji).catch(() => { });
            });
    
            await message.delete().catch(() => { });
        };
    },
};