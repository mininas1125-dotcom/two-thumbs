const c = require('./admob.json');
module.exports = [c.ios.appId, c.ios.interstitial, c.android.appId, c.android.interstitial].every(Boolean);
