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
    path.resolve(projectRoot, "../web/public/images/products"),
  ]),
];

// Metro resolves the shared PNG's generated asset-registry import from its own directory.
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  "react-native": path.resolve(projectRoot, "node_modules/react-native"),
};

module.exports = withNativeWind(config, {
  input: "./global.css",
  inlineRem: 16,
});