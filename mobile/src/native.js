/* Runs before website scripts; browser preview retains a standard clipboard fallback. */
(() => {
  const cap = window.Capacitor;
  const native = Boolean(cap?.isNativePlatform?.());
  if (native) document.documentElement.classList.add('vt-native');
  window.vtClipboardWrite = async text => {
    if (native && cap.isPluginAvailable?.('Clipboard')) {
      await cap.Plugins.Clipboard.write({ string: String(text) });
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(text));
    } else {
      throw new Error('Clipboard unavailable');
    }
  };
  window.vtHaptic = kind => {
    if (!native || !cap.isPluginAvailable?.('Haptics')) return;
    const plugin = cap.Plugins.Haptics;
    const promise = kind === 'success' || kind === 'error'
      ? plugin.notification({type: kind.toUpperCase()})
      : plugin.impact({style:'LIGHT'});
    Promise.resolve(promise).catch(() => {});
  };
})();
