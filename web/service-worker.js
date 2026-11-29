/* pas dans l’app Android : les fichiers y sont déjà sur le téléphone (le cache ne ferait que doubler la place) */
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()))
  addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
