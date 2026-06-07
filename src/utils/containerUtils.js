const discord = require("discord.js");

/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

const splitDescription = (description) => {
    const raw = description == null ? "" : String(description);
    const m = raw.match(/^(# ```.[^`]*```)\s*\n([\s\S]*)$/);

    if (m) {
        return { header: m[1].trim(), body: m[2].replace(/\s+$/, "") };
    };

    const mOnly = raw.match(/^(# ```📩[^`]*```)\s*$/);

    if (mOnly) {
        return { header: mOnly[1].trim(), body: "" };
    };

    return { header: "", body: raw };
};

const clampChunks = (text, maxLen) => {
    if (!text) {
        return [];
    };

    const chunks = [];

    for (let i = 0; i < text.length; i += maxLen) {
        chunks.push(text.slice(i, i + maxLen));
    };

    return chunks;
};

const pushChunks = (out, text) => {
    for (const chunk of clampChunks(text == null ? "" : String(text), 4000)) {
        out.push(new discord.TextDisplayBuilder().setContent(chunk));
    };
};

const addBlocks = (container, text) => {
    for (const chunk of clampChunks(text, 4000)) {
        container.addTextDisplayComponents((td) => td.setContent(chunk));
    };
};

const addFields = (embedLike) => {
    if (!embedLike) {
        return { description: "", color: null, imageUrl: null };
    };

    let data = embedLike;

    if (typeof embedLike.toJSON === "function") {
        data = embedLike.toJSON();
    } else if (embedLike.data && typeof embedLike.data === "object") {
        data = { ...embedLike.data };
    };

    let description = data.description != null ? String(data.description) : "";

    if (data.title) {
        description = description ? `## ${data.title}\n${description}`.trim() : `## ${data.title}`;
    };

    if (Array.isArray(data.fields) && data.fields.length > 0) {
        const fieldsBlock = data.fields.map((f) => `**${f.name}**\n${f.value}`).join("\n\n");

        description = description ? `${description}\n\n${fieldsBlock}` : fieldsBlock;
    };

    const imageUrl =
        data.image?.url ||
        data.thumbnail?.url ||
        null;

    const color = data.color != null ? data.color : null;

    return { description, color, imageUrl };
};

const resolveAccent = (fieldsColor, extra) => {
    if (fieldsColor != null) {
        return fieldsColor;
    };

    if (extra && extra.defaultAccentColor != null) {
        return extra.defaultAccentColor;
    };

    return null;
};

const buildContainer = ({ description, accentColor, imageUrl, actionRows, attachmentFiles }) => {
    const { header, body } = splitDescription(description);
    const container = new discord.ContainerBuilder();

    if (accentColor != null) {
        container.setAccentColor(accentColor);
    };

    const mainBody = body || (!header ? (description || "").trim() : "");

    if (header) {
        addBlocks(container, header);

        container.addSeparatorComponents((s) => s);
    };

    if (mainBody) {
        addBlocks(container, mainBody);

        container.addSeparatorComponents((s) => s);
    } else if (!header && (description || "").trim()) {
        addBlocks(container, String(description).trim());

        container.addSeparatorComponents((s) => s);
    };

    if (imageUrl) {
        container.addMediaGalleryComponents(
            new discord.MediaGalleryBuilder().addItems((item) =>
                item.setURL(imageUrl).setDescription(" "),
            ),
        );
        container.addSeparatorComponents((s) => s);
    };

    const filesList = Array.isArray(attachmentFiles) ? attachmentFiles : [];

    for (const att of filesList) {
        const name = att && (att.name != null ? String(att.name) : null);

        if (name) {
            container.addFileComponents(new discord.FileBuilder().setURL(`attachment://${name}`));
        };
    };

    if (filesList.length > 0) {
        container.addSeparatorComponents((s) => s);
    };

    const rows = Array.isArray(actionRows) ? actionRows : [];

    for (const row of rows) {
        if (row) {
            container.addActionRowComponents(row);
        };
    };

    if (rows.length > 0) {
        container.addSeparatorComponents((s) => s);
    };

    return container;
};

const compFlags = (extraFlags) => {
    let f = discord.MessageFlags.IsComponentsV2;

    if (extraFlags != null) {
        f |= extraFlags;
    };

    return f;
};

const stripMeta = (extra) => {
    const {
        allowedMentions,
        flags: extraFlags,
        files,
        leadingContent,
        trailingContent,
        defaultAccentColor,
        ...rest
    } = extra;

    return {
        allowedMentions,
        extraFlags,
        files,
        leadingContent,
        trailingContent,
        defaultAccentColor,
        rest,
    };
};

const buildComponents = (leadingContent, container, trailingContent) => {
    const components = [];

    pushChunks(components, leadingContent);

    components.push(container);

    pushChunks(components, trailingContent);

    return components;
};

const createEmbed = (embedLike, actionRows, extra = {}) => {
    const { allowedMentions, extraFlags, files, leadingContent, trailingContent, defaultAccentColor, rest } = stripMeta(extra);

    const fields = addFields(embedLike);
    const accentColor = resolveAccent(fields.color, { defaultAccentColor });

    const container = buildContainer({
        description: fields.description,
        accentColor,
        imageUrl: fields.imageUrl,
        actionRows,
        attachmentFiles: files,
    });

    const payload = {
        content: null,
        embeds: [],
        components: buildComponents(leadingContent, container, trailingContent),
        flags: compFlags(extraFlags),
        allowedMentions,
        ...rest,
    };

    if (files && files.length > 0) {
        payload.files = files;
    };

    return payload;
};

const createEmbeds = (embedLikes, actionRows, extra = {}) => {
    const { allowedMentions, extraFlags, files, leadingContent, trailingContent, defaultAccentColor, rest } = stripMeta(extra);

    const list = Array.isArray(embedLikes) ? embedLikes : [embedLikes];
    const rows = Array.isArray(actionRows) ? actionRows : [];

    const containers = list.map((emb, index) => {
        const fields = addFields(emb);
        const isLast = index === list.length - 1;
        const accentColor = resolveAccent(fields.color, { defaultAccentColor });

        return buildContainer({
            description: fields.description,
            accentColor,
            imageUrl: fields.imageUrl,
            actionRows: isLast ? rows : [],
            attachmentFiles: isLast ? files : undefined,
        });
    });

    const components = [];

    pushChunks(components, leadingContent);

    for (const c of containers) {
        components.push(c);
    };

    pushChunks(components, trailingContent);

    const payload = {
        content: null,
        embeds: [],
        components,
        flags: compFlags(extraFlags),
        allowedMentions,
        ...rest,
    };

    if (files && files.length > 0) {
        payload.files = files;
    };

    return payload;
};

const collectText = (containerComponent) => {
    const parts = [];

    const walk = (nodes) => {
        if (!nodes?.length) return;

        for (const n of nodes) {
            if (n.type === discord.ComponentType.TextDisplay && n.content) {
                parts.push(n.content);
            };

            if (n.components?.length) {
                walk(n.components);
            };
        };
    };

    walk(containerComponent.components || []);

    return String(parts.join("\n") || "").trimEnd();
};

const extractDescription = (message) => {
    if (message.embeds?.length) {
        return message.embeds.map((e) => e.description || "");
    };

    const out = [];

    for (const c of message.components || []) {
        if (c.type === discord.ComponentType.Container) {
            out.push(collectText(c));
        };
    };

    return out;
};

const getAction = (message, fn) => {
    if (message.flags?.has(discord.MessageFlags.IsComponentsV2)) {
        for (const top of message.components || []) {
            if (top.type === discord.ComponentType.Container && top.components?.length) {
                for (const ch of top.components) {
                    if (ch.type === discord.ComponentType.ActionRow) {
                        fn(ch);
                    };
                };
            };
        };
    } else {
        for (const row of message.components || []) {
            if (row.type === discord.ComponentType.ActionRow) {
                fn(row);
            };
        };
    };
};

const disableButtons = (message, accentColor = null) => {
    const descriptions = extractDescription(message);

    const desc = descriptions[0] || "";
    const fieldsColor = message.embeds?.[0]?.color != null ? message.embeds[0].color : accentColor;
    const embed = new discord.EmbedBuilder({ description: desc });

    if (fieldsColor != null) {
        embed.setColor(fieldsColor);
    };

    const rows = [];

    getAction(message, (row) => {
        const newRow = new discord.ActionRowBuilder();

        for (const c of row.components || []) {
            if (c.type !== discord.ComponentType.Button) continue;

            newRow.addComponents(discord.ButtonBuilder.from(c).setDisabled(true));
        };

        if (newRow.components.length > 0) {
            rows.push(newRow);
        };
    });

    const extra = {};

    if (message.flags?.has(discord.MessageFlags.IsComponentsV2)) {
        extra.flags = discord.MessageFlags.IsComponentsV2;
    };

    return createEmbed(embed, rows, extra);
};

module.exports = { splitDescription, addFields, buildContainer, createEmbed, createEmbeds, extractDescription, disableButtons };