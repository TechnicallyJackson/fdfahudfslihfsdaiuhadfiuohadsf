const cards = [...document.querySelectorAll("[data-tool]")];
let selectedIndex = 0;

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
  if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;

  event.preventDefault();
  const focusedIndex = cards.indexOf(document.activeElement);
  const currentIndex = focusedIndex >= 0
    ? focusedIndex
    : event.key === "ArrowDown" ? -1 : 0;
  selectCard(currentIndex + (event.key === "ArrowDown" ? 1 : -1), true);
});
