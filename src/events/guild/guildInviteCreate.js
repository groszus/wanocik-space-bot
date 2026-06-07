const discord = require('discord.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports = {
    name: discord.Events.InviteCreate,
    run: async (client, invite) => {
        if (!client.inviteCache) {
            client.inviteCache = new Map();
        };

        client.inviteCache.set(invite.code, invite.uses || 0);
    },
};