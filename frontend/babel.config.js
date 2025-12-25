module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // NativeWind v4 babel plugin disabled - causing errors
    // 'nativewind/babel',
    'react-native-reanimated/plugin',
  ],
};