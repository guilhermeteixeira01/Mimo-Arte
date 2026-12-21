(() => {
  const control = document.querySelector(".effects");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const layers = [];
  let enabled = !reduced.matches;
  try {
    if (localStorage.getItem("mimo-luzes") === "off") enabled = false;
  } catch {}

  // Paint each small sprite once. Only transform and opacity change afterwards.
  function star(color, trail) {
    const canvas = document.createElement("canvas");
    canvas.width = trail ? 144 : 48;
    canvas.height = 48;
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;
    const x = canvas.width - 24;
    if (trail) {
      const tail = ctx.createLinearGradient(0, 0, x, 0);
      tail.addColorStop(0, color + "00");
      tail.addColorStop(1, color);
      ctx.strokeStyle = tail;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.quadraticCurveTo(72, 42, x, 24);
      ctx.stroke();
    }
    ctx.translate(x, 24);
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 24);
    halo.addColorStop(0, "#fff");
    halo.addColorStop(0.25, color + "aa");
    halo.addColorStop(1, color + "00");
    ctx.fillStyle = halo;
    ctx.fillRect(-24, -24, 48, 48);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(0, -12);
    for (const [a, b] of [
      [8, 0],
      [0, 12],
      [-8, 0],
      [0, -12],
    ])
      ctx.quadraticCurveTo(0, 0, a, b);
    ctx.fill();
    return canvas;
  }

  const visibility = new IntersectionObserver((entries) => {
    for (const entry of entries)
      entry.target.classList.toggle("in-view", entry.isIntersecting);
  });
  for (const host of document.querySelectorAll(".hero,.divider,#sobre")) {
    const divider = host.matches(".divider");
    const layer = document.createElement("div");
    layer.className = "luzes";
    layer.setAttribute("aria-hidden", "true");
    const positions = divider
      ? [
          [23, 50],
          [70, 50],
        ]
      : [
          [8, 36],
          [29, 14],
          [58, 23],
          [80, 42],
          [17, 76],
          [66, 80],
          [45, 61],
          [86, 69],
        ];
    positions.forEach(([x, y], i) => {
      const sprite = star(
        ["#ffc5ec", "#ffe399", "#a7eaff"][i % 3],
        !divider && (i === 0 || i === 5),
      );
      sprite.style.left = x + "%";
      sprite.style.top = y + "%";
      sprite.style.animationDuration = 3.6 + (i % 4) * 0.8 + "s";
      sprite.style.animationDelay = -i * 1.7 + "s";
      layer.append(sprite);
    });
    host.append(layer);
    layers.push(layer);
    visibility.observe(layer);
  }
  function render() {
    for (const layer of layers) {
      layer.hidden = !enabled;
      layer.classList.toggle(
        "running",
        enabled && !document.hidden && !document.querySelector("dialog[open]"),
      );
    }
    control.hidden = false;
    control.lastElementChild.textContent = enabled
      ? "Pausar efeitos"
      : "Ativar efeitos";
  }
  control.onclick = () => {
    enabled = !enabled;
    try {
      localStorage.setItem("mimo-luzes", enabled ? "full" : "off");
    } catch {}
    render();
  };
  document.addEventListener("visibilitychange", render);
  reduced.addEventListener("change", () => {
    if (reduced.matches) enabled = false;
    render();
  });
  new MutationObserver(render).observe(document.querySelector("#gallery"), {
    attributes: true,
    attributeFilter: ["open"],
  });
  render();
})();
