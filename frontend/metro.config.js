const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

// Use path.resolve to ensure proper Windows path handling
const projectRoot = path.resolve(__dirname);

// Get default config
const defaultConfig = getDefaultConfig(projectRoot);

// Configure NativeWind
let config = defaultConfig;
try {
  const { withNativeWind } = require('nativewind/metro');
  const cssPath = path.join(projectRoot, 'src', 'global.css');
  config = withNativeWind(
    mergeConfig(defaultConfig, {}),
    { input: cssPath }
  );
} catch (error) {
  console.warn('NativeWind metro plugin not available:', error.message);
  config = defaultConfig;
}

module.exports = config;

