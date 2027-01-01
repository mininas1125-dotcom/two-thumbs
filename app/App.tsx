import { useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentType, Ref } from 'react';
import { AppState, BackHandler, Linking, Platform, Share, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView as RNWebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import type { InterstitialAd } from 'react-native-google-mobile-ads';
import WEB_HTML, { ADMOB, ADS_ON, BRAND } from './src/webapp';

// react-native-webview's class typings clash with React 19 types; same component, looser type.
type WebView = RNWebView;
const WebView = RNWebView as unknown as ComponentType<WebViewProps & { ref?: Ref<RNWebView> }>;

type GMA = typeof import('react-native-google-mobile-ads');
type Msg =
  | { type: 'haptic'; k: 'light' | 'medium' | 'heavy' }
  | { type: 'share'; text: string }
  | { type: 'screen'; play: boolean }
  | { type: 'ad' };

const STORE = Platform.select({
  android: `https://play.google.com/store/apps/details?id=${BRAND.id}`,
  default: BRAND.site,
});

export default function App() {
  useKeepAwake();
  const web = useRef<WebView>(null);
  const ad = useRef<InterstitialAd | null>(null);
  const adReady = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [pageKey, setPageKey] = useState(0);

  const run = useCallback((js: string) => {
    web.current?.injectJavaScript(`try{${js}}catch(e){};true;`);
  }, []);

  // Android back button: the page decides; it answers through a message-free round trip.
  const canLeave = useRef(false);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canLeave.current) return false;
      run(`if(!goBack())window.ReactNativeWebView.postMessage('{"type":"leave"}')`);
      return true;
    });
    return () => sub.remove();
  }, [run]);

  // Leaving the app pauses the match.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') run('pause()');
    });
    return () => sub.remove();
  }, [run]);

  // Ads: consent first, then one interstitial kept ready. Skipped entirely when ads are off.
  useEffect(() => {
    if (!ADS_ON) return;
    let g: GMA;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      g = require('react-native-google-mobile-ads') as GMA;
    } catch {
      return;
    }
    let stop = false;
    const unit = __DEV__ ? g.TestIds.INTERSTITIAL : Platform.OS === 'ios' ? ADMOB.ios : ADMOB.android;
    const load = () => {
      if (stop) return;
      const a = g.InterstitialAd.createForAdRequest(unit);
      adReady.current = false;
      a.addAdEventListener(g.AdEventType.LOADED, () => {
        adReady.current = true;
      });
      a.addAdEventListener(g.AdEventType.CLOSED, load);
      a.addAdEventListener(g.AdEventType.ERROR, () => setTimeout(load, 60_000));
      a.load();
      ad.current = a;
    };
    (async () => {
      try {
        await g.AdsConsent.gatherConsent();
      } catch {
        // The consent form could not be shown; the check below decides.
      }
      try {
        const info = await g.AdsConsent.getConsentInfo();
        if (!info.canRequestAds || stop) return;
        // The cartoon style can appeal to younger players, so only ask for family-safe ads.
        await g.default().setRequestConfiguration({ maxAdContentRating: g.MaxAdContentRating.PG });
        await g.default().initialize();
        load();
      } catch {
        // Leave ads off.
      }
    })();
    return () => {
      stop = true;
    };
  }, []);

  const onMessage = useCallback(
    (e: WebViewMessageEvent) => {
      let m: Msg | { type: 'leave' };
      try {
        m = JSON.parse(e.nativeEvent.data);
      } catch {
        return;
      }
      if (m.type === 'haptic') {
        const s = { light: 'Light', medium: 'Medium', heavy: 'Heavy' } as const;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle[s[m.k] ?? 'Light']).catch(() => undefined);
      } else if (m.type === 'share') {
        Share.share({ message: `${m.text} ${STORE}` }).catch(() => undefined);
      } else if (m.type === 'screen') {
        setPlaying(m.play);
      } else if (m.type === 'leave') {
        canLeave.current = true;
        BackHandler.exitApp();
        setTimeout(() => {
          canLeave.current = false;
        }, 500);
      } else if (m.type === 'ad' && adReady.current && ad.current) {
        ad.current.show().then(() => run('adShown()')).catch(() => undefined);
      }
    },
    [run],
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SafeAreaView style={[styles.root, playing ? styles.play : styles.home]} edges={['top']}>
        <SafeAreaView style={[styles.root, styles.play]} edges={['bottom']}>
          <WebView
            key={pageKey}
            ref={web}
            style={styles.web}
            originWhitelist={['*']}
            source={{ html: WEB_HTML, baseUrl: BRAND.site + 'app/' }}
            injectedJavaScriptBeforeContentLoaded={`window.__APP__=${JSON.stringify({
              version: BRAND.version,
              ads: ADS_ON,
            })};true;`}
            javaScriptEnabled
            domStorageEnabled
            mediaPlaybackRequiresUserAction={false}
            allowsInlineMediaPlayback
            bounces={false}
            overScrollMode="never"
            textZoom={100}
            setSupportMultipleWindows={false}
            onMessage={onMessage}
            onContentProcessDidTerminate={() => setPageKey((k) => k + 1)}
            onRenderProcessGone={() => setPageKey((k) => k + 1)}
            onShouldStartLoadWithRequest={(req: { url: string }) => {
              const u = req.url;
              if (u.startsWith('about:') || u.startsWith('data:') || u.startsWith(BRAND.site + 'app/')) return true;
              Linking.openURL(u).catch(() => undefined);
              return false;
            }}
          />
        </SafeAreaView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  home: { backgroundColor: '#e3231c' },
  play: { backgroundColor: '#3b0d0a' },
  web: { flex: 1, backgroundColor: '#3b0d0a' },
});
