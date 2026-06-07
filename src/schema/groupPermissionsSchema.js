const mongoose = require('mongoose');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

const groupPermissionsSchema = new mongoose.Schema({
    guildId: {
        type: String,
        required: true,
    },

    roleId: {
        type: String,
        required: true,
    },

    permissions: {
        type: Array,
        required: true,
    },
});

module.exports = mongoose.model('group_perms_data', groupPermissionsSchema);