const mongoose = require('mongoose');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

const inviteSchema = new mongoose.Schema({
    inviterId: {
        type: String,
        required: true,
    },

    invitedUserId: {
        type: String,
        required: true,
    },

    timestamp: {
        type: Number,
        required: true,
    },
});

module.exports = mongoose.model('invite_data', inviteSchema);