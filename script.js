/* ════════════════════════════════════════════════════════════════════
   SERATA GIOCHI 2026 · script.js
   ✏️ EDIT THE CONFIG BELOW — everything else is automatic
   ════════════════════════════════════════════════════════════════════ */

const CONFIG = {
  // ← YOUR WhatsApp number: country code + number, NO "+", NO spaces
  whatsappNumber: "447746699443",

  // Message pre-filled when the user taps "Confirm my"
  confirmMessage: "Eccomiii!🎄",

  // Dates — NOTE: month is 0-based (11 = December)
  confirmDeadline: { y: 2026, m: 11, d: 6 },
  gameNight:       { y: 2026, m: 11, d: 27 },

  // ✏️ LOCATION: Update this when you have the address
  locationAddress: "", // e.g., "Via Roma 123, Milano"

  // ✏️ Add a name here every time someone confirms
  players: [
    "Guido", "Giada", "Marta", "Fabio", "Federica",
    "Sofia", "Gaia", "Chiara", "Bruno", "Nicholas",
    "Elia", "Alessia", "Giovanni", "Matteo R."
  ],
  maxPlayers: 30,
};

/* ─────────────────────────────────────────────────────────── */

document.documentElement.classList.add("js");

const REDUCED = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const $ = (sel) => document.querySelector(sel);


/* ---------- countdown (days only) ---------- */

function daysLeft({ y, m, d }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(y, m, d);

  return Math.round((target - today) / 86400000);
}


function countUp(el, to, dur = 1100) {
  if (!el) return;

  if (REDUCED || to <= 0) {
    el.textContent = Math.max(to, 0);
    return;
  }

  const t0 = performance.now();

  const ease = (x) => 1 - Math.pow(1 - x, 3);

  (function frame(t) {
    const p = Math.min(1, (t - t0) / dur);

    el.textContent = Math.round(ease(p) * to);

    if (p < 1) requestAnimationFrame(frame);
  })(t0);
}


/* ---------- deadline countdown stamp on invitation ---------- */

(function deadlineStamp() {
  const label = $("#deadlineStampLabel");
  const number = $("#deadlineStampCount");
  const unit = $("#deadlineStampUnit");
  const stamp = $("#eventDeadlineStamp");

  if (!label || !number || !unit) return;

  const days = daysLeft(CONFIG.confirmDeadline);

  if (days > 0) {
    label.textContent = "MANCANO";

    unit.textContent = days === 1 ? "GIORNO" : "GIORNI";

    countUp(number, days, 1100);

    if (stamp) {
      stamp.setAttribute(
        "aria-label",
        `Mancano ${days} ${days === 1 ? "giorno" : "giorni"} alla scadenza`
      );
    }

  } else if (days === 0) {
    label.textContent = "OGGI";
    number.textContent = "0";
    unit.textContent = "GIORNI";

    if (stamp) {
      stamp.setAttribute("aria-label", "La scadenza è oggi");
    }

  } else {
    label.textContent = "SCADUTO";
    number.textContent = "0";
    unit.textContent = "GIORNI";

    if (stamp) {
      stamp.setAttribute(
        "aria-label",
        "Il termine per confermare è passato"
      );
    }
  }
})();


/* ---------- clickable location tag on invitation ---------- */

(function locationLinks() {
  const tag = $("#eventLocationTag");

  if (!tag) return;

  const address = CONFIG.locationAddress.trim();

  if (address) {
    const mapsUrl =
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

    tag.href = mapsUrl;
    tag.target = "_blank";
    tag.rel = "noopener";

    tag.classList.add("has-address");

    tag.setAttribute(
      "aria-label",
      "Apri la location in Google Maps"
    );

    tag.title = "Apri la location in Google Maps";

  } else {
    tag.href = "#";

    tag.setAttribute(
      "aria-label",
      "La location verrà annunciata prossimamente"
    );

    tag.title = "La location verrà annunciata prossimamente";

    tag.addEventListener("click", (e) => {
      e.preventDefault();
      showToast("L'indirizzo verrà annunciato presto! 🎄");
    });
  }
})();


/* ---------- joined players banner ---------- */

(function joinedPlayersWidget() {
  const count = CONFIG.players.length;

  const joinedCount = $("#joinedCount");
  const joinedCopy = $("#joinedCopy");
  const joinedAvatars = $("#joinedAvatars");
  const joinedWidget = $("#joinedWidget");

  if (joinedCount) {
    countUp(joinedCount, count, 1300);
  }

  // Updated text
  if (joinedCopy) {
    joinedCopy.textContent = count === 1
      ? "giocatore ha già confermato. E tu, cosa aspetti?"
      : "giocatori hanno già confermato. E tu, cosa aspetti?";
  }

  // Use the players' initials, matching the original confirmed-player chips.
  if (joinedAvatars) {
    joinedAvatars.replaceChildren();

    CONFIG.players.slice(0, 3).forEach((name, i) => {
      const avatar = document.createElement("span");

      avatar.className = "joined-avatar";

      avatar.textContent = (
        name[0] + (name[1] || "")
      ).toUpperCase();

      avatar.title = name;

      avatar.style.animationDelay = `${200 + i * 100}ms`;

      joinedAvatars.appendChild(avatar);
    });

    // Display +N for remaining players
    if (count > 3) {
      const extra = document.createElement("span");

      extra.className = "joined-extra";

      extra.textContent = `+${count - 3}`;

      extra.setAttribute(
        "aria-label",
        `${count - 3} altri giocatori`
      );

      joinedAvatars.appendChild(extra);
    }
  }

  if (joinedWidget) {
    joinedWidget.setAttribute(
      "aria-label",
      `${count} ${count === 1 ? "giocatore ha" : "giocatori hanno"} già dato conferma`
    );
  }
})();


/* ---------- WhatsApp CTA ---------- */

(function cta() {
  const link = $("#cta");

  if (!link) return;

  const url =
    `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(CONFIG.confirmMessage)}`;

  link.href = url;

  if (
    /X{4,}/.test(CONFIG.whatsappNumber) ||
    CONFIG.whatsappNumber === "391234567890"
  ) {
    console.warn(
      "🎅 Ricordati di impostare il numero WhatsApp reale in CONFIG (script.js)!"
    );
  }

  link.addEventListener("click", () => {
    const r = link.getBoundingClientRect();

    confetti(
      r.left + r.width / 2,
      r.top + r.height / 2
    );

    showToast("Messaggio pronto: invialo in chat! 🎄");
  });


  function confetti(x, y) {
    if (REDUCED) return;

    const colors = [
      "#e8464e",
      "#ffc857",
      "#2fae6b",
      "#9fd8ff",
      "#ffffff"
    ];

    for (let i = 0; i < 28; i++) {
      const p = document.createElement("div");

      p.className = "confetti";

      p.style.background = colors[i % colors.length];

      p.style.left = x + "px";
      p.style.top = y + "px";

      document.body.appendChild(p);

      const dx = (Math.random() - 0.5) * 260;
      const up = -(60 + Math.random() * 140);
      const rot = (Math.random() - 0.5) * 720;

      p.animate(
        [
          {
            transform: "translate(0,0) rotate(0deg)",
            opacity: 1
          },
          {
            transform: `translate(${dx * 0.7}px, ${up}px) rotate(${rot * 0.6}deg)`,
            opacity: 1,
            offset: 0.45
          },
          {
            transform: `translate(${dx}px, ${up + 240}px) rotate(${rot}deg)`,
            opacity: 0
          }
        ],
        {
          duration: 900 + Math.random() * 600,
          easing: "cubic-bezier(.2,.7,.3,1)"
        }
      ).onfinish = () => p.remove();
    }
  }
})();


/* ---------- FAQ accordion ---------- */

(function faq() {
  const items = [...document.querySelectorAll(".faq-item")];

  const toggleBtn = $("#faqToggle");

  if (!toggleBtn || !items.length) return;

  function setOpen(item, open) {
    item.classList.toggle("open", open);

    item.querySelector(".faq-q").setAttribute(
      "aria-expanded",
      String(open)
    );
  }

  items.forEach((item) => {
    const question = item.querySelector(".faq-q");

    if (!question) return;

    question.addEventListener("click", () => {
      setOpen(item, !item.classList.contains("open"));

      syncToggleLabel();
    });
  });

  toggleBtn.addEventListener("click", () => {
    const anyClosed = items.some(
      (i) => !i.classList.contains("open")
    );

    items.forEach((i) => setOpen(i, anyClosed));

    syncToggleLabel();
  });

  function syncToggleLabel() {
    const anyClosed = items.some(
      (i) => !i.classList.contains("open")
    );

    toggleBtn.textContent = anyClosed ? "Espandi" : "Chiudi";
  }
})();


/* ---------- scroll reveal ---------- */

(function reveal() {
  const els = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window) || REDUCED) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    });
  }, {
    threshold: 0.12
  });

  els.forEach((el) => io.observe(el));
})();


/* ---------- stars ---------- */

(function stars() {
  const box = $("#stars");

  if (!box) return;

  const n = window.innerWidth < 500 ? 45 : 75;

  const frag = document.createDocumentFragment();

  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");

    s.className = "star";

    const size = (Math.random() * 1.8 + 1).toFixed(1);

    s.style.cssText =
      `left:${Math.random() * 100}%;top:${Math.random() * 78}%;width:${size}px;height:${size}px;--d:${(2 + Math.random() * 3).toFixed(1)}s;--dl:${(Math.random() * 4).toFixed(1)}s`;

    frag.appendChild(s);
  }

  box.appendChild(frag);
})();


/* ---------- string lights ---------- */

(function lights() {
  const box = $("#lights");

  if (!box) return;

  const colors = [
    "#ff5d5d",
    "#ffc857",
    "#4fd58f",
    "#7ec8ff"
  ];

  const count = Math.ceil(window.innerWidth / 26);

  for (let i = 0; i < count; i++) {
    const b = document.createElement("span");

    b.className = "bulb";

    b.style.left = `${i * 26 + 6}px`;

    b.style.setProperty(
      "--c",
      colors[i % colors.length]
    );

    b.style.setProperty(
      "--dl",
      `${(i % 7) * 0.33}s`
    );

    box.appendChild(b);
  }
})();


/* ---------- Santa walks with scroll ---------- */

(function santaWalk() {
  const santa = $("#santa");
  const bar = $("#ctaBar");

  if (!santa || !bar) return;

  let lastY = window.scrollY;
  let ticking = false;

  function place() {
    santa.style.bottom = `${bar.offsetHeight + 5}px`;

    const max =
      document.documentElement.scrollHeight - window.innerHeight;

    const p = max > 0
      ? Math.min(1, Math.max(0, window.scrollY / max))
      : 0;

    const x =
      p * (window.innerWidth - santa.offsetWidth - 8) + 4;

    santa.style.transform = `translateX(${x}px)`;
  }

  function onScroll() {
    const y = window.scrollY;

    if (y < lastY - 2) {
      santa.classList.add("flip");
    } else if (y > lastY + 2) {
      santa.classList.remove("flip");
    }

    lastY = y;

    if (!ticking) {
      ticking = true;

      requestAnimationFrame(() => {
        place();
        ticking = false;
      });
    }
  }

  window.addEventListener(
    "scroll",
    onScroll,
    { passive: true }
  );

  window.addEventListener("resize", place);

  place();
})();


/* ---------- snowfall ---------- */

(function snowfall() {
  const canvas = $("#snow");

  if (REDUCED || !canvas) {
    if (canvas) canvas.remove();
    return;
  }

  const ctx = canvas.getContext("2d");

  let W, H;
  let flakes = [];
  let rafId = null;
  let last = performance.now();

  function resize() {
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    W = window.innerWidth;
    H = window.innerHeight;

    canvas.width = W * dpr;
    canvas.height = H * dpr;

    canvas.style.width = W + "px";
    canvas.style.height = H + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const n = Math.min(
      140,
      Math.round(W / 6)
    );

    flakes = Array.from(
      { length: n },
      () => spawn(true)
    );
  }

  function spawn(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -6,
      r: 0.8 + Math.random() * 2.6,
      vy: 18 + Math.random() * 42,
      amp: 6 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      sway: 0.4 + Math.random() * 0.9,
      a: 0.35 + Math.random() * 0.55
    };
  }

  function frame(t) {
    const dt = Math.min(
      (t - last) / 1000,
      0.05
    );

    last = t;

    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = "#f4f9ff";

    for (const f of flakes) {
      f.y += f.vy * dt;

      f.x +=
        Math.sin((t / 1000) * f.sway + f.phase) *
        f.amp * dt;

      if (f.y > H + 6) {
        Object.assign(f, spawn(false));
      }

      ctx.globalAlpha = f.a;

      ctx.beginPath();

      ctx.arc(
        f.x,
        f.y,
        f.r,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    ctx.globalAlpha = 1;

    rafId = requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);

  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    }
  );

  resize();

  rafId = requestAnimationFrame(frame);
})();


/* ---------- sticky countdown bar ---------- */

(function stickyCountdown() {
  const sticky = $("#stickyCd");

  const section = document.querySelector(".event-intro");

  const stickyConfirm = $("#stickyConfirm");
  const stickyGame = $("#stickyGame");

  if (!sticky || !section) return;

  function sync() {
    if (stickyConfirm) {
      stickyConfirm.textContent = Math.max(
        daysLeft(CONFIG.confirmDeadline),
        0
      );
    }

    if (stickyGame) {
      stickyGame.textContent = Math.max(
        daysLeft(CONFIG.gameNight),
        0
      );
    }
  }

  sync();

  if (!("IntersectionObserver" in window)) {
    sticky.classList.add("is-stuck");
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (
        !entry.isIntersecting &&
        entry.boundingClientRect.top < 0
      ) {
        sticky.classList.add("is-stuck");
        sync();

      } else if (entry.isIntersecting) {
        sticky.classList.remove("is-stuck");
      }
    });
  }, {
    threshold: 0
  });

  io.observe(section);
})();


/* ---------- toast helper (shared) ---------- */

function showToast(msg) {
  const t = $("#toast");

  if (!t) return;

  t.textContent = msg;

  t.classList.add("show");

  setTimeout(() => {
    t.classList.remove("show");
  }, 2800);
}
