const mongoose = require('mongoose');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

const giveawaySchema = new mongoose.Schema({
    guildId: {
        type: String,
        required: true,
    },

    channelId: {
        type: String,
        required: true,
    },

    messageId: {
        type: String,
        required: true,
    },

    hostId: {
        type: String,
        required: true,
    },

    winnersSize: {
        type: String,
        required: true,
    },

    endsAtDate: {
        type: Number,
        required: true,
    },

    prize: {
        type: String,
        required: true,
    },

    ended: {
        type: Boolean,
        required: true,
    },

    members: {
        type: Array,
        required: true,
    },
});

module.exports = mongoose.model('giveaways', giveawaySchema);