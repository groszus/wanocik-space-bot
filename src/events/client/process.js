/**
 * Copyright (c) okizek, 2020-2026. All rights reserved.
 * Unauthorized distribution prohibited. See license.txt.
 */

process.on('uncaughtException', (error, origin) => {
    console.log(origin);
    console.log(error);
});

process.on('unhandledRejection', (error, origin) => {
    console.log(origin);
    console.log(error);
});