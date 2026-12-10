// Targets: community docs pages reached through a release redirect, such as
// /docs/community/v1.1.2/ to /docs/community/v1.1.0/?from=v1.1.2.
// Shows which docs version covers the release, then drops the query.

(function () {
  const params = new URLSearchParams(window.location.search);
  const from = params.get("from");
  const docs = window.location.pathname.match(
    /^\/docs\/community\/(v\d+\.\d+\.\d+)\//,
  );
  if (!from || !docs || !/^v\d+\.\d+\.\d+$/.test(from)) return;

  params.delete("from");
  const query = params.toString();
  history.replaceState(
    null,
    "",
    window.location.pathname +
      (query ? `?${query}` : "") +
      window.location.hash,
  );

  const series = docs[1].replace(/\.\d+$/, ".x");

  document.addEventListener("DOMContentLoaded", () => {
    window.addToast?.({
      title: `Plakar ${from}`,
      message: `Plakar ${from} is part of the ${series} major release. These docs cover every ${series} release.`,
      type: "info",
      duration: 8000,
    });
  });
})();
