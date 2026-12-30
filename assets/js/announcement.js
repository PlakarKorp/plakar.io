// Targets: layouts/partials/common/header/announcement.html
// Loaded as a blocking script right after the bar, so a closed bar never flashes.
(function () {
  const bar = document.getElementById("announcement");
  const key = "announcement-closed";

  try {
    bar.hidden = localStorage.getItem(key) === bar.dataset.id;
  } catch {
    /* storage unavailable: the bar stays visible */
  }

  document
    .getElementById("announcement-close")
    .addEventListener("click", () => {
      bar.hidden = true;
      try {
        localStorage.setItem(key, bar.dataset.id);
      } catch {
        /* storage unavailable: the bar comes back on the next page */
      }
    });
})();
