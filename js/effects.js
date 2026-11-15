(() => {
  const EFFECTS = {
    trail: ["comet-trail", "meteor-shower"],
    aura: ["moon-aura", "solar-crown"],
    background: ["nebula-sky", "blue-supernova"]
  };

  let canvas;
  let ctx;
  let particles = [];
  let equipped = {};
  let animationId = null;
  let lastMeteor = 0;
  let lastPointer = null;
  let observer = null;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function createCanvas() {
    if (canvas) return;

    canvas = document.createElement("canvas");
    canvas.id = "cosmeticEffectsCanvas";
    document.body.appendChild(canvas);

    ctx = canvas.getContext("2d");
    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);

    window.addEventListener("pointermove", (event) => {
      if (equipped.trail !== "comet-trail" || reducedMotion) return;

      const x = event.clientX;
      const y = event.clientY;

      if (lastPointer) {
        const distance = Math.hypot(
          x - lastPointer.x,
          y - lastPointer.y
        );

        const count = Math.min(5, Math.ceil(distance / 12));

        for (let i = 0; i < count; i++) {
          particles.push({
            x: x + (Math.random() - 0.5) * 8,
            y: y + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 1.2,
            vy: Math.random() * 1.2,
            life: 1,
            size: Math.random() * 3 + 1,
            hue: [195, 220, 265, 285][
              Math.floor(Math.random() * 4)
            ]
          });
        }
      }

      lastPointer = { x, y };
    });
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createMeteor() {
    particles.push({
      type: "meteor",
      x: Math.random() * window.innerWidth,
      y: -20,
      vx: 4 + Math.random() * 4,
      vy: 5 + Math.random() * 4,
      life: 1,
      size: 1 + Math.random() * 2
    });
  }

  function drawParticles(timestamp) {
    if (!ctx) return;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Meteor Shower
    if (
      equipped.trail === "meteor-shower" &&
      !reducedMotion &&
      timestamp - lastMeteor > 450
    ) {
      createMeteor();
      lastMeteor = timestamp;
    }

    particles.forEach(p => {
      if (p.type === "meteor") {
        const tailX = p.x - p.vx * 7;
        const tailY = p.y - p.vy * 7;

        const gradient = ctx.createLinearGradient(
          tailX, tailY, p.x, p.y
        );

        gradient.addColorStop(0, "rgba(140,120,255,0)");
        gradient.addColorStop(1, "rgba(210,225,255,0.95)");

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = p.size;
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#a9baff";
        ctx.stroke();

        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.012;
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

        ctx.fillStyle =
          `hsla(${p.hue}, 100%, 80%, ${p.life})`;

        ctx.shadowBlur = 12;
        ctx.shadowColor = `hsl(${p.hue}, 100%, 75%)`;
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.025;
        p.size *= 0.985;
      }
    });

    ctx.shadowBlur = 0;

    particles = particles.filter(p =>
      p.life > 0 &&
      p.x > -100 &&
      p.x < window.innerWidth + 100 &&
      p.y < window.innerHeight + 100
    );

    animationId = requestAnimationFrame(drawParticles);
  }

  // Find revealed stars and apply the equipped aura.
  function updateStarAuras() {
    document.querySelectorAll(
      ".star, .map-star, .star-node, .constellation-star, [data-star-id]"
    ).forEach(star => {
      const classes = star.className?.baseVal || star.className || "";

      const revealed =
        /\b(revealed|unlocked|is-revealed|unlocked-star|discovered|collected)\b/i.test(classes) ||
        star.dataset.revealed === "true" ||
        star.dataset.unlocked === "true" ||
        star.getAttribute("aria-label")?.toLowerCase().includes("revealed");

      star.classList.toggle(
        "cosmetic-revealed-star",
        Boolean(revealed)
      );
    });
  }

  function updateBackground() {
    document.body.classList.remove(
      "cosmetic-nebula-sky",
      "cosmetic-blue-supernova"
    );

    if (equipped.background === "nebula-sky") {
      document.body.classList.add("cosmetic-nebula-sky");
    }

    if (equipped.background === "blue-supernova") {
      document.body.classList.add("cosmetic-blue-supernova");
    }
  }

  function updateAura() {
    document.body.classList.remove(
      "cosmetic-moon-aura",
      "cosmetic-solar-crown"
    );

    if (equipped.aura === "moon-aura") {
      document.body.classList.add("cosmetic-moon-aura");
    }

    if (equipped.aura === "solar-crown") {
      document.body.classList.add("cosmetic-solar-crown");
    }

    updateStarAuras();
  }

  function updateTrail() {
    if (equipped.trail !== "comet-trail") {
      lastPointer = null;
      particles = particles.filter(p => p.type === "meteor");
    }

    if (equipped.trail !== "meteor-shower") {
      particles = particles.filter(p => p.type !== "meteor");
    }
  }

  function update(state) {
    if (!state || !state.equipped) return;

    equipped = {
      trail: state.equipped.trail || null,
      aura: state.equipped.aura || null,
      background: state.equipped.background || null
    };

    createCanvas();
    updateTrail();
    updateAura();
    updateBackground();

    if (!animationId && !reducedMotion) {
      animationId = requestAnimationFrame(drawParticles);
    }
  }

  function init() {
    if (!observer) {
      observer = new MutationObserver(() => {
        updateStarAuras();
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "data-revealed", "data-unlocked"]
      });
    }

    try {
      if (typeof state !== "undefined") {
        update(state);
      }
    } catch (error) {
      console.warn("StarMap effects initialization:", error);
    }
  }

  window.StarMapEffects = {
    update,
    init
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
