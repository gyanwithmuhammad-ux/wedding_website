document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ===================== COVER + MUSIC ===================== */
  const cover = document.getElementById("cover");
  const openBtn = document.getElementById("openBtn");
  const music = document.getElementById("bgMusic");
  const toggle = document.getElementById("musicToggle");

  function setToggle() {
    const playing = music && !music.paused;
    toggle.classList.toggle("playing", playing);
    toggle.classList.toggle("muted", !playing);
  }

  function playMusic() {
    if (!music) return;
    music.volume = 0.4;
    music.play().then(setToggle).catch(setToggle);
  }

  openBtn.addEventListener("click", () => {
    cover.classList.add("open");
    document.body.classList.remove("locked");
    playMusic();
    setTimeout(() => (cover.style.display = "none"), 1400);
    revealOnScroll();
    burstCelebration(10);
  });

  toggle.addEventListener("click", () => {
    if (music.paused) { playMusic(); } else { music.pause(); setToggle(); }
  });
  setToggle();

  /* ===================== COLOR PALETTE SWITCHER ===================== */
  const PALETTE_META_COLORS = {
    crimson: "#fbf4ec",
    emerald: "#f3eee1",
    marigold: "#fdf7eb",
    plum: "#faf2f5"
  };

  const paletteToggle = document.getElementById("paletteToggle");
  const palettePopover = document.getElementById("palettePopover");
  const paletteOptions = document.querySelectorAll("[data-set-palette]");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyPalette(name) {
    const valid = PALETTE_META_COLORS[name] ? name : "crimson";
    document.documentElement.setAttribute("data-palette", valid);
    if (themeMeta) themeMeta.setAttribute("content", PALETTE_META_COLORS[valid]);
    paletteOptions.forEach(btn => {
      const isActive = btn.dataset.setPalette === valid;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-checked", String(isActive));
    });
    try { localStorage.setItem("wedding_palette", valid); } catch (_) {}
  }

  try {
    const savedPalette = localStorage.getItem("wedding_palette");
    if (savedPalette) applyPalette(savedPalette);
  } catch (_) {}

  paletteToggle.addEventListener("click", e => {
    e.stopPropagation();
    const open = palettePopover.classList.toggle("open");
    paletteToggle.setAttribute("aria-expanded", String(open));
  });

  paletteOptions.forEach(btn => {
    btn.addEventListener("click", () => {
      applyPalette(btn.dataset.setPalette);
      palettePopover.classList.remove("open");
      paletteToggle.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", e => {
    if (!palettePopover.contains(e.target) && e.target !== paletteToggle) {
      palettePopover.classList.remove("open");
      paletteToggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ===================== SCROLL REVEAL ===================== */
  const reveals = document.querySelectorAll(".reveal");
  function revealOnScroll() {
    const h = window.innerHeight;
    reveals.forEach(el => {
      if (el.getBoundingClientRect().top < h - 75) el.classList.add("visible");
    });
  }
  window.addEventListener("scroll", revealOnScroll, { passive: true });
  window.addEventListener("resize", revealOnScroll);
  revealOnScroll();

  /* ===================== ACTIVE NAV ===================== */
  const sections = document.querySelectorAll("main section");
  const navLinks = document.querySelectorAll(".nav-link");
  function updateNav() {
    let current = sections[0].id;
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 220) current = s.id;
    });
    navLinks.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + current));
  }
  window.addEventListener("scroll", updateNav, { passive: true });
  updateNav();

  /* ===================== COUNTDOWN ===================== */
  // 14 Feb 2027, 7:30 PM India time (UTC+5:30)
  const target = new Date("2027-02-14T19:30:00+05:30").getTime();
  const els = {
    d: document.getElementById("cdD"),
    h: document.getElementById("cdH"),
    m: document.getElementById("cdM"),
    s: document.getElementById("cdS")
  };
  const pad = n => String(n).padStart(2, "0");

  function tick() {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff %= 864e5;
    const h = Math.floor(diff / 36e5); diff %= 36e5;
    const m = Math.floor(diff / 6e4);
    const s = Math.floor((diff % 6e4) / 1e3);
    els.d.textContent = pad(d);
    els.h.textContent = pad(h);
    els.m.textContent = pad(m);
    els.s.textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);

  /* ===================== CEREMONIES ITINERARY TABS ===================== */
  const EVENTS = {
    haldi: {
      time: "Feb 13 · 10:30 AM · Courtyard Lawn",
      dress: "Attire: Marigold & Ivory",
      title: "Chandan, Haldi & Henna Blooms",
      desc: "A sun-drenched morning of fragrant sandalwood, turmeric blessings, folk melodies, and intricate bridal mehendi beneath floral canopies."
    },
    sangeet: {
      time: "Feb 13 · 7:00 PM · Darbar Veranda",
      dress: "Attire: Jewel-Toned Festive",
      title: "Lanterns, Music & Sangeet Sandhya",
      desc: "An evening of classical sitar, joyful family performances, and warm hospitality beneath glowing brass chandeliers and starlight."
    },
    vivah: {
      time: "Feb 14 · 5:30 PM Baraat · 7:30 PM Pheras",
      dress: "Attire: Traditional Indian Silk",
      title: "Baraat Welcome & Shubh Vivah",
      desc: "Following the royal Baraat procession and Jaimala under the lotus mandap, Aarav & Meera take seven sacred vows around the Agni."
    },
    reception: {
      time: "Feb 14 · 9:00 PM Onwards · Poolside Pavilion",
      dress: "Attire: Heritage Royal Evening",
      title: "Ashirwad & Royal Wedding Feast",
      desc: "Celebrate the newlyweds with a candlelit Rajasthani heritage dinner, sweet delicacies, and heartfelt blessings."
    }
  };

  const eventTabs = document.querySelectorAll(".event-tab");
  const evTime = document.getElementById("evTime");
  const evDress = document.getElementById("evDress");
  const evTitle = document.getElementById("evTitle");
  const evDesc = document.getElementById("evDesc");
  const eventPanel = document.getElementById("eventPanel");

  eventTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const data = EVENTS[tab.dataset.event];
      if (!data) return;
      eventTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      eventPanel.style.opacity = "0";
      setTimeout(() => {
        evTime.textContent = data.time;
        evDress.textContent = data.dress;
        evTitle.textContent = data.title;
        evDesc.textContent = data.desc;
        eventPanel.style.opacity = "1";
      }, 150);
    });
  });

  /* ===================== SAPTAPADI (SEVEN VOWS) ===================== */
  const VOWS = [
    { title: "First Step · Nourishment & Care", text: "We promise to cherish and nurture each other, sharing abundance and simplicity in harmony." },
    { title: "Second Step · Strength & Vitality", text: "We vow to stand beside one another in courage, health, and unwavering devotion." },
    { title: "Third Step · Shared Dharma & Grace", text: "We promise to build a home anchored in generosity, gratitude, and righteous purpose." },
    { title: "Fourth Step · Joy & Companionship", text: "We pledge to fill every ordinary day with warmth, laughter, and deep respect." },
    { title: "Fifth Step · Family & Continuity", text: "We honour our elders and commit to passing down love, kindness, and heritage." },
    { title: "Sixth Step · Harmony Through Seasons", text: "Through sunlight and storm alike, our hearts will walk in steady, patient unity." },
    { title: "Seventh Step · Eternal Friendship", text: "With this seventh step, we become lifelong friends — one spirit across lifetimes." }
  ];

  const vowPills = document.querySelectorAll(".vow-pill");
  const vowTitle = document.getElementById("vowTitle");
  const vowText = document.getElementById("vowText");

  vowPills.forEach(pill => {
    pill.addEventListener("click", () => {
      const idx = Number(pill.dataset.vow);
      const item = VOWS[idx];
      if (!item) return;
      vowPills.forEach(p => p.classList.toggle("active", p === pill));
      vowTitle.textContent = item.title;
      vowText.textContent = item.text;
    });
  });

  /* ===================== GUEST BLESSINGS WALL ===================== */
  const DEFAULT_WISHES = [
    { name: "Raghav & Kavita Verma", label: "Ashirwad", wish: "May your marriage glow as warmly as diyas in a winter courtyard. Wishing you endless joy!" },
    { name: "Ananya Chatterjee", label: "Ashirwad", wish: "Wishing Aarav & Meera a lifetime of laughter, music, and boundless ashirwad." },
    { name: "Prof. Harishankar Iyer", label: "Ashirwad", wish: "May Lord Ganesha keep every path smooth and radiant for you both. Shubham Bhavatu!" }
  ];

  const blessingForm = document.getElementById("blessingForm");
  const blessingStatus = document.getElementById("blessingStatus");
  const wishesGrid = document.getElementById("wishesGrid");

  function loadWishes() {
    try {
      const stored = JSON.parse(localStorage.getItem("wedding_blessings_v2") || "null");
      if (Array.isArray(stored) && stored.length) return stored;
    } catch (_) {}
    return DEFAULT_WISHES;
  }

  function renderWishes(list) {
    wishesGrid.innerHTML = "";
    list.slice(0, 6).forEach(entry => {
      const card = document.createElement("article");
      card.className = "wish-note";
      const p = document.createElement("p");
      p.textContent = "“" + entry.wish + "”";
      const foot = document.createElement("footer");
      const who = document.createElement("span");
      who.textContent = entry.name;
      const badge = document.createElement("span");
      badge.textContent = entry.label || "Ashirwad";
      foot.append(who, badge);
      card.append(p, foot);
      wishesGrid.appendChild(card);
    });
  }

  let wishesList = loadWishes();
  renderWishes(wishesList);

  blessingForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("guestName").value.trim();
    const wish = document.getElementById("guestWish").value.trim();
    if (!name || !wish) return;

    const newEntry = { name, label: "Ashirwad", wish };
    wishesList = [newEntry, ...wishesList];
    try { localStorage.setItem("wedding_blessings_v2", JSON.stringify(wishesList.slice(0, 12))); } catch (_) {}
    renderWishes(wishesList);

    blessingStatus.textContent = `Thank you, ${name}! Your blessing has been added to our keepsake wall.`;
    blessingForm.reset();
    burstCelebration(14);
  });

  /* ===================== ICS CALENDAR DOWNLOAD ===================== */
  const downloadIcsBtn = document.getElementById("downloadIcs");
  downloadIcsBtn.addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Aarav and Meera Wedding//EN",
      "BEGIN:VEVENT",
      "UID:aarav-meera-20270214@shubhvivah",
      "DTSTAMP:20261217T120000Z",
      "DTSTART:20270214T120000Z",
      "DTEND:20270214T180000Z",
      "SUMMARY:Aarav & Meera — Shubh Vivah",
      "DESCRIPTION:Join us to celebrate the sacred wedding ceremony of Aarav Sharma & Meera Kapoor.",
      "LOCATION:Suryagarh Heritage Courtyard, Amer Road, Jaipur, Rajasthan",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Aarav-and-Meera-Wedding.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  /* ===================== BUTTERFLIES (per card) ===================== */
  if (!reduceMotion) {
    const img = new Image();
    img.src = "img/butterfly.webp";

    const stages = [...document.querySelectorAll(".butterfly-canvas")].map(canvas => {
      const parent = canvas.parentElement;
      const stage = { canvas, parent, ctx: canvas.getContext("2d"), w: 0, h: 0, list: [] };
      const resize = () => {
        stage.w = canvas.width = parent.clientWidth;
        stage.h = canvas.height = parent.clientHeight;
      };
      resize();
      window.addEventListener("resize", resize);
      const make = () => ({
        x: Math.random() * stage.w, y: Math.random() * stage.h,
        tx: Math.random() * stage.w, ty: Math.random() * stage.h,
        speed: 0.35 + Math.random() * 0.35, flap: Math.random() * 6.28
      });
      stage.list = [make(), make()];
      return stage;
    });

    function frame() {
      stages.forEach(s => {
        s.ctx.clearRect(0, 0, s.w, s.h);
        s.list.forEach(b => {
          const dx = b.tx - b.x, dy = b.ty - b.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 20) {
            b.tx = 30 + Math.random() * (s.w - 60);
            b.ty = 30 + Math.random() * (s.h - 60);
          }
          b.x += (dx / dist) * b.speed;
          b.y += (dy / dist) * b.speed + Math.sin(b.flap) * 0.3;
          b.flap += 0.12;
          const size = 38, sx = 0.35 + Math.abs(Math.sin(b.flap)) * 0.65;
          const ang = Math.atan2(dy, dx) + Math.PI / 2;
          s.ctx.save();
          s.ctx.translate(b.x, b.y);
          s.ctx.rotate(ang * 0.25);
          s.ctx.shadowColor = "rgba(255, 215, 150, .85)";
          s.ctx.shadowBlur = 12;
          s.ctx.scale(sx, 1);
          s.ctx.drawImage(img, -size / 2, -size / 2, size, size * (img.height / img.width));
          s.ctx.restore();
        });
      });
      requestAnimationFrame(frame);
    }
    img.onload = frame;
  }

  /* ===================== PETALS + SPARKLES ===================== */
  const fx = document.getElementById("fx");

  function spawnPetal() {
    if (document.hidden || reduceMotion) return;
    const p = document.createElement("div");
    const size = 22 + Math.random() * 26;
    p.className = "petal";
    p.style.left = Math.random() * 100 + "vw";
    p.style.width = p.style.height = size + "px";
    p.style.setProperty("--drift", Math.random() * 160 - 80 + "px");
    p.style.animationDuration = 9 + Math.random() * 6 + "s";
    fx.appendChild(p);
    setTimeout(() => p.remove(), 15500);
  }

  function spawnSparkle() {
    if (document.hidden || reduceMotion) return;
    const s = document.createElement("div");
    s.className = "sparkle";
    s.style.left = Math.random() * 100 + "vw";
    s.style.top = Math.random() * 100 + "vh";
    const size = 3 + Math.random() * 5;
    s.style.width = s.style.height = size + "px";
    fx.appendChild(s);
    setTimeout(() => s.remove(), 2300);
  }

  function burstCelebration(count) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        spawnPetal();
        spawnSparkle();
      }, i * 90);
    }
  }

  if (!reduceMotion) {
    setInterval(spawnPetal, 1100);
    setInterval(spawnSparkle, 450);
  }
});
