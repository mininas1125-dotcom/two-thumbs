// The Google Mobile Ads native module is linked only when config/admob.json is filled in.
module.exports = {
  dependencies: require('./config/ads-on')
    ? {}
    : { 'react-native-google-mobile-ads': { platforms: { android: null, ios: null } } },
};
