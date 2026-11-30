const flow = document.querySelector(".flow-demo");
const play = flow.querySelector(".flow-play");
const status = flow.querySelector(".flow-status");
const scene = flow.querySelector(".scene");

play.addEventListener("click", () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    flow.classList.remove("is-playing");
    status.textContent = "Animation is disabled by your reduced-motion setting; the scene description and sequence are available below.";
    return;
  }
  flow.classList.remove("is-playing");
  void flow.offsetWidth;
  flow.classList.add("is-playing");
  status.textContent = "Playing the example sequence.";
});

flow.addEventListener("animationend", (event) => {
  if (event.target === scene && event.animationName === "scene-timeline") {
    status.textContent = "Animation finished. Play again to repeat the sequence.";
  }
});
