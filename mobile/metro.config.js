const path = require("node:path");

const {
  getDefaultConfig,
} = require("expo/metro-config");

const {
  withNativeWind,
} = require("nativewind/metro");

const projectRoot = __dirname;

const sharedRoot = path.resolve(
  projectRoot,
  "../shared"
);

const config = getDefaultConfig(
  projectRoot
);

config.watchFolders = [
  ...new Set([
    ...(config.watchFolders || []),
    sharedRoot,
  ]),
];

module.exports = withNativeWind(config, {
  input: "./global.css",
  inlineRem: 16,
});