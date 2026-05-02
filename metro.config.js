const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Prevent Metro from picking up .mjs ESM files that contain import.meta
// (e.g. zustand/middleware uses import.meta.env for Redux DevTools detection)
config.resolver.sourceExts = config.resolver.sourceExts.filter(
  (ext) => ext !== 'mjs'
);

module.exports = config;
