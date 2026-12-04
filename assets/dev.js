const DEV_MENU_COOKIE = "techtools-dev=1";
const DEFAULT_PREVIEW = "simulations/css.html";
const frame = document.querySelector("#preview-frame");
const panel = document.querySelector("#preview-panel");
const address = document.querySelector("#preview-address");
const status = document.querySelector("#preview-status");
const minimizeButton = document.querySelector("#minimize-preview");
const restoreButton = document.querySelector("#restore-preview");
const fullscreenButton = document.querySelector("#fullscreen-preview");

if (!document.cookie.split(";").some((cookie) => cookie.trim() === DEV_MENU_COOKIE)) {
  window.location.replace("./");
} else {
  document.documentElement.hidden = false;
  loadPreview();
}

function loadPreview() {
  const requestedSource = new URLSearchParams(window.location.search).get("src") || DEFAULT_PREVIEW;
  const simulationsPath = new URL("simulations/", window.location.href);

  try {
    const previewUrl = new URL(requestedSource, window.location.href);
    if (
      previewUrl.origin !== window.location.origin
      || !previewUrl.pathname.startsWith(simulationsPath.pathname)
      || !previewUrl.pathname.endsWith(".html")
    ) {
      status.textContent = "Preview must be an HTML file inside the simulations folder.";
      return;
    }

    address.textContent = previewUrl.pathname.slice(new URL(".", window.location.href).pathname.length);
    frame.src = previewUrl.href;
  } catch {
    status.textContent = "That preview URL is not valid.";
  }
}

minimizeButton.addEventListener("click", () => {
  panel.hidden = true;
  minimizeButton.hidden = true;
  minimizeButton.setAttribute("aria-expanded", "false");
  restoreButton.hidden = false;
});

restoreButton.addEventListener("click", () => {
  panel.hidden = false;
  minimizeButton.hidden = false;
  minimizeButton.setAttribute("aria-expanded", "true");
  restoreButton.hidden = true;
});

fullscreenButton.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement === panel) {
      await document.exitFullscreen();
    } else {
      await panel.requestFullscreen();
    }
  } catch (error) {
    status.textContent = `Fullscreen could not be opened: ${error.message}`;
  }
});

document.addEventListener("fullscreenchange", () => {
  fullscreenButton.textContent = document.fullscreenElement === panel ? "Exit fullscreen" : "Fullscreen";
});
