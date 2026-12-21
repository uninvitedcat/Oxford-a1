/* Native-only enhancements. No auth credentials or tokens are added to this bundle. */
(() => {
  const cap = window.Capacitor;
  if (!cap?.isNativePlatform?.()) return;
  const plugins = cap.Plugins;
  const $ = id => document.getElementById(id);
  const visible = id => Boolean($(id) && !$(id).classList.contains('hidden') && !$(id).hidden);
  const click = id => { if ($(id)) $(id).click(); };
  // Use the game's existing close logic, including its duel-forfeit confirmation.
  if (cap.getPlatform() === 'android' && cap.isPluginAvailable('App')) {
    plugins.App.addListener('backButton', ({ canGoBack }) => {
      if (visible('vtg-root')) return window.VTGames?.close();
      if (visible('duel-modal')) return click('d-close');
      if (visible('lb-modal')) return click('lb-close');
      if (visible('welcome-modal')) return click('profile-close');
      if (visible('studio-workspace')) return click('studio-home-btn');
      if (!document.body.classList.contains('studio-active')) return click('nav-home');
      if (canGoBack) window.history.back();
      else plugins.App.minimizeApp().catch(() => {});
    });
  }
  const earned = window.groveEarn;
  if (typeof earned === 'function') window.groveEarn = (...args) => {
    const before = $('grove-count')?.textContent;
    const result = earned(...args);
    if ($('grove-count')?.textContent !== before) window.vtHaptic('success');
    return result;
  };
  // A subtle touch response for native navigation, not for every animation.
  document.addEventListener('click', event => {
    if (event.target.closest('.nav-item, #d-host, #d-join, #d-rematch'))
      window.vtHaptic('tap');
  });
  const banner = document.createElement('div');
  banner.id = 'vt-native-offline';
  banner.role = 'status';
  banner.textContent = 'Çevrimdışısın · Düello için bağlantı gerekli.';
  banner.hidden = true;
  document.body.append(banner);
  const network = () => { banner.hidden = navigator.onLine !== false; };
  window.addEventListener('online', network);
  window.addEventListener('offline', network);
  network();
  if (cap.isPluginAvailable('Keyboard')) {
    const on = () => document.documentElement.classList.add('vt-keyboard-visible');
    const off = () => document.documentElement.classList.remove('vt-keyboard-visible');
    plugins.Keyboard.addListener('keyboardWillShow', on);
    plugins.Keyboard.addListener('keyboardDidShow', on);
    plugins.Keyboard.addListener('keyboardDidHide', off);
  }
})();
