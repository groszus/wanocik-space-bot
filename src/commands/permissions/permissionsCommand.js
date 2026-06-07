const discord = require('discord.js');
const config = require("../../config.js");
const { Text, TextInput } = require('../../utils/textUtils.js');
const { getInteractionLang, t } = require('../../utils/langUtils.js');

const userPermissionsSchema = require('../../schema/userPermissionsSchema.js');
const groupPermissionsSchema = require('../../schema/groupPermissionsSchema.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports.data = {
    name: "permissions",
    description: "Ta komenda pozwala na zarządzanie uprawnieniami użytkowników i grup.",
    options: [
        {
            type: discord.ApplicationCommandOptionType.Subcommand,
            name: "user",
            description: "Ta komenda pozwala na zarządzanie uprawnieniami użytkowników.",
            options: [
                {
                    type: discord.ApplicationCommandOptionType.String,
                    name: "action",
                    description: "Wprowadź akcję.",
                    required: true,
                    choices: [
                        {
                            name: "add",
                            value: "add",
                        },
                        {
                            name: "remove",
                            value:"remove",
                        },
                        {
                            name: "check",
                            value: "check",
                        },
                    ],
                },
                {
                    type: discord.ApplicationCommandOptionType.User,
                    name: "user",
                    description: "Wprowadź użytkownika.",
                    required: true,
                },
                {
                    type: discord.ApplicationCommandOptionType.String,
                    name: "permission",
                    description: "Wprowadź permisję.",
                    required: false,
                },
            ],
        },
        {
            type: discord.ApplicationCommandOptionType.Subcommand,
            name: "group",
            description: "Ta komenda pozwala na zarządzanie uprawnieniami grup.",
            options: [
                {
                    type: discord.ApplicationCommandOptionType.String,
                    name: "action",
                    description: "Wprowadź akcję.",
                    required: true,
                    choices: [
                        {
                            name: "add",
                            value: "add",
                        },
                        {
                            name: "remove",
                            value: "remove",
                        },
                        {
                            name: "check",
                            value: "check",
                        },
                    ],
                },
                {
                    type: discord.ApplicationCommandOptionType.Role,
                    name: "group",
                    description: "Wprowadź rolę.",
                    required: true,
                },
                {
                    type: discord.ApplicationCommandOptionType.String,
                    name: "permission",
                    description: "Wprowadź permisję.",
                    required: false,
                },
            ],
        },
    ],
    overridePermissions: [ 'Administrator' ],
    permissions: [],
    cooldown: 5,
};

module.exports.run = async (client, interaction) => {
    const lang = getInteractionLang(interaction);
    
    const subCommandInput = interaction.options.getSubcommand();
    const actionInput = interaction.options.getString('action');
    const userInput = interaction.options.getUser("user") || interaction.options.getRole("group");
    const permissionInput = interaction.options.getString('permission');

    if (subCommandInput == 'user') {
        if (interaction.guild.members.cache.get(userInput.id) == null) {
            return interaction.reply({
                content: config.botConfig.commandPrefix + t(lang, "permissions.user_not_found"),
                ephemeral: true,
            });
        };

        const userData = await userPermissionsSchema.findOne({ guildId: interaction.guild.id, userId: userInput.id });

        switch (actionInput) {
            case 'add':
                if (!permissionInput) {
                    return interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.permission_required"),
                        ephemeral: true,
                    });
                };

                if (userData && userData.permissions.includes(permissionInput)) {
                    await interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.user_has_permission", {
                            USER: new Text(TextInput.USER_MENTION, userInput.id),
                            PERMISSION: permissionInput,
                        }),
                        ephemeral: true,
                    });
                } else {
                    await userPermissionsSchema.updateOne({ guildId: interaction.guild.id, userId: userInput.id }, { $addToSet: { permissions: permissionInput } }, { upsert: true });

                    await interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.user_granted", {
                            USER: new Text(TextInput.USER_MENTION, userInput.id),
                            PERMISSION: permissionInput,
                        }),
                        ephemeral: true,
                    });
                };

                break;
            case 'remove':
                if (!permissionInput) {
                    return interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.permission_required"),
                        ephemeral: true,
                    });
                };

                if (!userData || !userData.permissions.includes(permissionInput)) {
                    await interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.user_not_have_permission", {
                            USER: new Text(TextInput.USER_MENTION, userInput.id),
                            PERMISSION: permissionInput,
                        }),
                        ephemeral: true,
                    });
                } else {
                    await userPermissionsSchema.updateOne({ guildId: interaction.guild.id, userId: userInput.id }, { $pull: { permissions: permissionInput } });

                    await interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.user_removed", {
                            USER: new Text(TextInput.USER_MENTION, userInput.id),
                            PERMISSION: permissionInput,
                        }),
                        ephemeral: true,
                    });
                };

                break;
            case 'check':
                let permissionsList = t(lang, "permissions.no_permissions");

                if (userData && userData.permissions.length > 0) {
                    permissionsList = userData.permissions.join(', ');
                };

                await interaction.reply({
                    content: config.botConfig.commandPrefix + t(lang, "permissions.user_permissions_list", {
                        USER: new Text(TextInput.USER_MENTION, userInput.id),
                        PERMISSIONS: new Text(TextInput.CODEBLOCK, permissionsList),
                    }),
                    ephemeral: true,
                });

                break;
        };
    } else if (subCommandInput == 'group') {
        if (interaction.guild.roles.cache.get(userInput.id) == null) {
            return interaction.reply({
                content: config.botConfig.commandPrefix + t(lang, "permissions.role_not_found"),
                ephemeral: true,
            });
        };

        const groupData = await groupPermissionsSchema.findOne({ guildId: interaction.guild.id, roleId: userInput.id });

        switch (actionInput) {
            case 'add':
                if (!permissionInput) {
                    return interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.permission_required"),
                        ephemeral: true,
                    });
                };

                if (groupData && groupData.permissions.includes(permissionInput)) {
                    await interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.group_has_permission", {
                            ROLE: new Text(TextInput.ROLE_MENTION, userInput.id),
                            PERMISSION: permissionInput,
                        }),
                        ephemeral: true,
                    });
                } else {
                    await groupPermissionsSchema.updateOne({ guildId: interaction.guild.id, roleId: userInput.id }, { $addToSet: { permissions: permissionInput } }, { upsert: true });

                    await interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.group_granted", {
                            ROLE: new Text(TextInput.ROLE_MENTION, userInput.id),
                            PERMISSION: permissionInput,
                        }),
                        ephemeral: true,
                    });
                };

                break;

            case 'remove':
                if (!permissionInput) {
                    return interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.permission_required"),
                        ephemeral: true,
                    });
                };

                if (!groupData || !groupData.permissions.includes(permissionInput)) {
                    await interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.group_not_have_permission", {
                            ROLE: new Text(TextInput.ROLE_MENTION, userInput.id),
                            PERMISSION: permissionInput,
                        }),
                        ephemeral: true,
                    });
                } else {
                    await groupPermissionsSchema.updateOne({ guildId: interaction.guild.id, roleId: userInput.id }, { $pull: { permissions: permissionInput } });

                    await interaction.reply({
                        content: config.botConfig.commandPrefix + t(lang, "permissions.group_removed", {
                            ROLE: new Text(TextInput.ROLE_MENTION, userInput.id),
                            PERMISSION: permissionInput,
                        }),
                        ephemeral: true,
                    });
                };

                break;

            case 'check':
                let permissionsList = t(lang, "permissions.no_permissions");

                if (groupData && groupData.permissions.length > 0) {
                    permissionsList = groupData.permissions.join(', ');
                };

                await interaction.reply({
                    content: config.botConfig.commandPrefix + t(lang, "permissions.group_permissions_list", {
                        ROLE: new Text(TextInput.ROLE_MENTION, userInput.id),
                        PERMISSIONS: new Text(TextInput.CODEBLOCK, permissionsList),
                    }),
                    ephemeral: true,
                });

                break;
            
            default:
                break;
        };
    };
};