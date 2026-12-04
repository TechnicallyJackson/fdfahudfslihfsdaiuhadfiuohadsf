const cards = [...document.querySelectorAll("[data-tool]")];
const DEV_MENU_KEY = "key";
const DEV_MENU_COOKIE = "techtools-dev";
let selectedIndex = 0;
let typedKeys = "";

function selectCard(index, focus = false) {
  selectedIndex = (index + cards.length) % cards.length;
  cards.forEach((card, cardIndex) => {
    const selected = cardIndex === selectedIndex;
    card.classList.toggle("is-selected", selected);
    card.setAttribute("aria-current", String(selected));
  });

  if (focus) {
    cards[selectedIndex].focus();
    cards[selectedIndex].scrollIntoView({ block: "nearest" });
  }
}

cards.forEach((card, index) => {
  card.setAttribute("aria-current", String(index === selectedIndex));
  card.classList.toggle("is-selected", index === selectedIndex);
  card.addEventListener("focus", () => selectCard(index));
});

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  const target = event.target;
  const isEditing = target instanceof HTMLElement
    && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
  if (!isEditing && event.key.length === 1) {
    typedKeys = (typedKeys + event.key.toLowerCase()).slice(-DEV_MENU_KEY.length);
    if (typedKeys === DEV_MENU_KEY) {
      typedKeys = "";
      const enteredKey = window.prompt("Developer key");
      if (enteredKey === DEV_MENU_KEY) {
        const path = new URL(".", window.location.href).pathname;
        const secure = window.location.protocol === "https:" ? "; Secure" : "";
        document.cookie = `${DEV_MENU_COOKIE}=1; Path=${path}; Max-Age=86400; SameSite=Strict${secure}`;
        window.location.assign(new URL("dev.html", window.location.href));
      }
    }
  }

  if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;

  event.preventDefault();
  const focusedIndex = cards.indexOf(document.activeElement);
  const currentIndex = focusedIndex >= 0
    ? focusedIndex
    : event.key === "ArrowDown" ? -1 : 0;
  selectCard(currentIndex + (event.key === "ArrowDown" ? 1 : -1), true);
});
