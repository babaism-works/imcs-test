"use strict";

globalThis.argEnvironment = (() => {
  const placement = {"environment": "test", "origin": "https://babaism-works.github.io", "root": "/imcs-test/"};
  const root = new URL("../../", document.currentScript.src);
  const valid = placement && root.origin === placement.origin &&
    root.pathname === placement.root && location.origin === root.origin &&
    location.pathname.startsWith(root.pathname);
  const environment = valid ? placement.environment : null;
  const prefix = environment ? `imcs.arg.v2:${environment}:` : null;
  return Object.freeze({
    key: (suffix) => prefix ? prefix + suffix : null,
    root: root.pathname,
    developmentRequested: () => (environment === "local-multi" || environment === "local-subdir") &&
      new URLSearchParams(location.search).get("dev") === "1"
  });
})();
