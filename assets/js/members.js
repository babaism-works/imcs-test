"use strict";

(() => {
  const normalSeen = "members-overview-seen";
  const revised = "members-overview-revised";
  const eligible = {
    type: "all",
    conditions: [
      { type: "flag", id: normalSeen },
      { type: "legacyUnlocked" },
      { type: "legacyViewed", id: "INT-08" }
    ]
  };

  const directory = new URL("./", location.href).pathname;
  const photo = new URL("../../assets/images/staff-photo-20191018.jpg", location.href).pathname;

  function isOtherPage(url) {
    if (!url) return false;
    const { origin, pathname } = new URL(url);
    if (origin !== location.origin) return true;
    return pathname !== directory && pathname !== directory + "index.html" &&
      pathname !== directory.slice(0, -1) && pathname !== photo;
  }

  function isRevisit(restored) {
    const activation = window.navigation?.activation;
    if (activation) {
      if (activation.navigationType === "reload") return false;
      if (activation.navigationType === "traverse") return isOtherPage(activation.from?.url);
      return isOtherPage(activation.from?.url || document.referrer);
    }

    // Referrer alone cannot identify the page left during a history traversal.
    const entry = performance.getEntriesByType("navigation")[0];
    return !restored && entry?.type === "navigate" && isOtherPage(document.referrer);
  }

  function showVersion(restored = false) {
    const snapshot = portalStateSnapshot();
    const applied = matchesPortalCondition({ type: "effect", id: revised }, snapshot) ||
      (matchesPortalCondition(eligible, snapshot) && isRevisit(restored) &&
        setPortalMilestone("effects", revised));
    document.documentElement.classList.toggle("members-revised", applied);
  }

  showVersion();
  window.addEventListener("pageshow", ({ persisted }) => {
    if (persisted) showVersion(true);
    if (!document.documentElement.classList.contains("members-revised")) {
      setPortalMilestone("flags", normalSeen);
    }
  });
})();
