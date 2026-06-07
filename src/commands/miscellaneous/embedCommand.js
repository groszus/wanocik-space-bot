const discord = require('discord.js');
const config = require('../../config.js');
const container = require('../../utils/containerUtils.js');
const { getInteractionLang, t } = require('../../utils/langUtils.js');

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

module.exports.data = {
    name: "embed",
    description: "Ta komenda pozwala na generowanie embedów.",
    options: [
        {
            name: "channel",
            description: "Wprowadź kanał.",
            type: discord.ApplicationCommandOptionType.Channel,
            required: true,
        },
        {
            name: "message_id",
            description: "Wprowadź wiadomość.",
            type: discord.ApplicationCommandOptionType.String,
            required: false,
        },
    ],
    overridePermissions: [],
    permissions: [ config.botConfig.permissionsPrefix + "embed" ],
    cooldown: 5,
};

module.exports.run = async (client, interaction) => {
    const lang = getInteractionLang(interaction);
    
    await interaction.deferReply({ ephemeral: true });

    const channelInput = interaction.options.getChannel("channel");
    const idInput = interaction.options.getString("message_id");

    const embedData = {
        title: "",
        description: "",
        color: null,
        image: null,
        footer: null,
        editMode: "",
        targetMessage: null,
    };

    if (idInput) {
        try {
            const targetMessage = await channelInput.messages.fetch(idInput);

            if (!targetMessage) {
                return interaction.editReply({
                    content: t(lang, "embed.message_not_found"),
                });
            };

            if (!targetMessage.author.bot) {
                return interaction.editReply({
                    content: t(lang, "embed.message_not_bot"),
                });
            };

            const existingEmbed = targetMessage.embeds[0];
            const logicalDesc = container.extractDescription(targetMessage);

            if (!existingEmbed && logicalDesc.length === 0) {
                return interaction.editReply({
                    content: t(lang, "embed.no_embed_or_container"),
                });
            };

            if (existingEmbed) {
                embedData.title = existingEmbed.title || "";
                embedData.description = existingEmbed.description || "";
                embedData.color = existingEmbed.color;
                embedData.image = existingEmbed.image?.url || null;
                embedData.footer = existingEmbed.footer?.text || null;
            } else {
                embedData.description = logicalDesc[0] || "";
            };

            embedData.targetMessage = targetMessage;
        } catch {
            return interaction.editReply({
                content: t(lang, "embed.cannot_fetch_message"),
            });
        };
    };

    const updatePreview = async (componentsDisabled = false) => {
        const previewEmbed = new discord.EmbedBuilder();

        if (embedData.title) previewEmbed.setTitle(embedData.title);
        if (embedData.description) previewEmbed.setDescription(embedData.description);
        if (embedData.color !== null && embedData.color !== undefined) previewEmbed.setColor(embedData.color);
        if (embedData.image) previewEmbed.setImage(embedData.image);
        if (embedData.footer) previewEmbed.setFooter({ text: embedData.footer });

        const empty = !embedData.title && !embedData.description && !embedData.image && !embedData.footer && (embedData.color === null || embedData.color === undefined);

        if (empty) {
            previewEmbed.setDescription(t(lang, "embed.preview_placeholder"));
        };

        const select = new discord.StringSelectMenuBuilder({
            custom_id: "embed_builder_field",
            placeholder: t(lang, "embed.field_select_placeholder"),
            min_values: 1,
            max_values: 1,
            disabled: componentsDisabled,
            options: [
                { label: t(lang, "embed.field_title"), value: "title" },
                { label: t(lang, "embed.field_description"), value: "description" },
                { label: t(lang, "embed.field_image"), value: "image" },
                { label: t(lang, "embed.field_footer"), value: "footer" },
                { label: t(lang, "embed.field_color"), value: "color" },
            ],
        });

        const sendBtn = new discord.ButtonBuilder({
            custom_id: "embed_builder_send",
            label: "✅",
            style: discord.ButtonStyle.Secondary,
            disabled: componentsDisabled,
        });

        const cancelBtn = new discord.ButtonBuilder({
            custom_id: "embed_builder_cancel",
            label: "❌",
            style: discord.ButtonStyle.Secondary,
            disabled: componentsDisabled,
        });

        await interaction.editReply({
            ...container.createEmbed(
                previewEmbed,
                [
                    new discord.ActionRowBuilder({ components: [select] }),
                    new discord.ActionRowBuilder({ components: [sendBtn, cancelBtn] }),
                ],
                { flags: discord.MessageFlags.Ephemeral },
            ),
        });
    };

    await updatePreview(false);

    const replyMessage = await interaction.fetchReply();
    const userFilter = (i) => i.user.id === interaction.user.id;

    const componentCollector = replyMessage.createMessageComponentCollector({
        filter: userFilter,
        time: 300000,
    });

    const messageCollector = interaction.channel.createMessageCollector({
        filter: (m) => m.author.id === interaction.user.id,
        time: 300000,
    });

    const stopAll = () => {
        componentCollector.stop();
        messageCollector.stop();
    };

    const disableUi = async () => {
        try {
            await updatePreview(true);
        } catch { };
    };

    componentCollector.on("collect", async (i) => {
        if (i.isStringSelectMenu() && i.customId === "embed_builder_field") {
            const field = i.values[0];

            embedData.editMode = field;

            let label = field;

            if (field === "title") label = t(lang, "embed.field_label_title");
            else if (field === "description") label = t(lang, "embed.field_label_description");
            else if (field === "image") label = t(lang, "embed.field_label_image");
            else if (field === "footer") label = t(lang, "embed.field_label_footer");
            else if (field === "color") label = t(lang, "embed.field_label_color");

            await i.reply({
                content: t(lang, "embed.fill_field_prompt", { FIELD: label }),
                ephemeral: true,
            });

            return;
        };

        if (i.isButton() && i.customId === "embed_builder_send") {
            if (!embedData.description.trim()) {
                await i.reply({
                    content: t(lang, "embed.empty_description"),
                    ephemeral: true,
                });

                return;
            };

            const finalEmbed = new discord.EmbedBuilder().setDescription(embedData.description);

            if (embedData.title) finalEmbed.setTitle(embedData.title);
            if (embedData.color !== null && embedData.color !== undefined) finalEmbed.setColor(embedData.color);
            if (embedData.image) finalEmbed.setImage(embedData.image);
            if (embedData.footer) finalEmbed.setFooter({ text: embedData.footer });

            if (embedData.targetMessage) {
                try {
                    await embedData.targetMessage.edit(container.createEmbed(finalEmbed, []));

                    await i.reply({
                        content: t(lang, "embed.edited"),
                        ephemeral: true,
                    });
                } catch {
                    await i.reply({
                        content: t(lang, "embed.cannot_edit_send_new"),
                        ephemeral: true,
                    });

                    await channelInput.send(container.createEmbed(finalEmbed, []));
                };
            } else {
                await channelInput.send(container.createEmbed(finalEmbed, []));

                await i.reply({
                    content: t(lang, "embed.sent"),
                    ephemeral: true,
                });
            };

            return;
        };

        if (i.isButton() && i.customId === "embed_builder_cancel") {
            await i.reply({
                content: t(lang, "embed.cancelled"),
                ephemeral: true,
            });

            stopAll();

            await disableUi();
        };
    });

    componentCollector.on("end", async (collected) => {
        if (collected.size === 0) {
            try {
                await interaction.editReply({
                    content: t(lang, "embed.timeout"),
                    components: [],
                });
            } catch { };
        };
    });

    messageCollector.on("collect", async (m) => {
        if (!embedData.editMode) return;

        const field = embedData.editMode;

        if (field === "color") {
            let colorValue = m.content.trim();

            if (colorValue.startsWith("#")) {
                colorValue = colorValue.substring(1);
            };

            const parsedColor = parseInt(colorValue, 16);

            if (isNaN(parsedColor)) {
                await m.reply({
                    content: t(lang, "embed.invalid_color"),
                    ephemeral: true,
                });

                embedData.editMode = "";

                return;
            };

            embedData.color = parsedColor;
        } else if (field === "title") {
            embedData.title = m.content;
        } else if (field === "description") {
            embedData.description = m.content;
        } else if (field === "image") {
            embedData.image = m.content;
        } else if (field === "footer") {
            embedData.footer = m.content;
        };

        embedData.editMode = "";

        await m.delete().catch(() => {});

        await updatePreview(false);
    });
};