/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

class Text {
    constructor(style, content) {
        this.style = style;
        this.content = content;
    };

    toString() {
        return this.style.apply(this.content);
    };
};

class TextInput {
    static BOLD = {
        apply: (text) => `**${text}**`,
    };

    static ITALIC = {
        apply: (text) => `*${text}*`,
    };

    static STRIKETHROUGH = {
        apply: (text) => `~~${text}~~`,
    };

    static UNDERSCORE = {
        apply: (text) => `__${text}__`,
    };

    static SPOILER = {
        apply: (text) => `||${text}||`,
    };

    static CODEBLOCK = {
        apply: (text) => `\`\`\`${text}\`\`\``,
    };

    static USER_MENTION = {
        apply: (text) => `<@${text}>`,
    };

    static ROLE_MENTION = {
        apply: (text) => `<@&${text}>`,
    };

    static CHANNEL_MENTION = {
        apply: (text) => `<#${text}>`,
    };
};

module.exports = { Text, TextInput };