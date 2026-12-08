// Targets: layouts/partials/home/resilience-as-code.html
// Elements: .home-code-tabs

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".home-code-tabs").forEach((editor) => {
    const tabs = editor.querySelectorAll("[data-tab]");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) =>
          t.setAttribute("aria-selected", String(t === tab)),
        );
        editor.querySelectorAll("[data-panel]").forEach((panel) => {
          panel.hidden = panel.dataset.panel !== tab.dataset.tab;
        });
      });
    });
  });
});
