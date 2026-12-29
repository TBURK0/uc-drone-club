(function () {
  "use strict";

  // FormSubmit AJAX endpoint. Keep this the only place the inbox URL lives.
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/ucdroneclub@gmail.com";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toggle = document.querySelector(".nav-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  document.querySelectorAll(".section, .stat-strip, .foot").forEach(function (el) {
    el.classList.add("reveal");
  });
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  const carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    const track = carousel.querySelector(".carousel-track");
    const slides = Array.from(track.children);
    const dots = carousel.querySelector("[data-dots]");
    slides.forEach(function (_, i) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Go to step " + (i + 1));
      b.addEventListener("click", function () { go(i); });
      dots.appendChild(b);
    });
    function index() {
      const max = track.scrollWidth - track.clientWidth;
      if (max > 0 && track.scrollLeft >= max - 4) return slides.length - 1;
      const origin = track.getBoundingClientRect().left;
      let best = 0;
      let dist = Infinity;
      slides.forEach(function (slide, i) {
        const d = Math.abs(slide.getBoundingClientRect().left - origin);
        if (d < dist) { dist = d; best = i; }
      });
      return best;
    }
    function paint() {
      const i = index();
      Array.from(dots.children).forEach(function (dot, n) {
        dot.setAttribute("aria-current", n === i ? "true" : "false");
      });
    }
    function go(i) {
      const next = Math.max(0, Math.min(slides.length - 1, i));
      const left = slides[next].getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
      track.scrollTo({ left: left, behavior: reduceMotion ? "auto" : "smooth" });
    }
    carousel.querySelector("[data-prev]").addEventListener("click", function () { go(index() - 1); });
    carousel.querySelector("[data-next]").addEventListener("click", function () { go(index() + 1); });
    track.addEventListener("scroll", paint, { passive: true });
    paint();
  }

  const term = document.getElementById("term");
  const lines = [
    "$ ucdc sim --event drone-sim-hackathon",
    "event: Drone Sim Hackathon",
    "when: March 5–7, 2027",
    "arena: virtual sim",
    "score: quantitative",
    "teams: 1-4",
    "ai_tools: allowed",
    "license: MIT required",
    "prize_pool: Announcing soon",
    "$ ./run_track --id A",
    "track A: software sim-to-real",
    "$ _"
  ];
  if (term) {
    if (reduceMotion) {
      term.textContent = lines.join("\n");
    } else {
      let li = 0;
      let ci = 0;
      let buf = "";
      function type() {
        if (li >= lines.length) return;
        const line = lines[li];
        if (ci < line.length) {
          buf += line.charAt(ci);
          ci += 1;
          term.textContent = buf + "█";
          setTimeout(type, line.charAt(0) === "$" ? 28 : 12);
        } else {
          buf += "\n";
          li += 1;
          ci = 0;
          term.textContent = buf;
          setTimeout(type, 220);
        }
      }
      type();
    }
  }

  function bindGain(id) {
    const input = document.getElementById(id);
    const out = document.getElementById(id + "-v");
    if (!input || !out) return function () { return 0; };
    const sync = function () { out.textContent = input.value; };
    input.addEventListener("input", sync);
    sync();
    return function () { return Number(input.value); };
  }
  const kp = bindGain("kp");
  const ki = bindGain("ki");
  const kd = bindGain("kd");

  const canvas = document.getElementById("sim-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const state = {
      x: 140, y: 220, vx: 0, vy: 0,
      tx: 520, ty: 160,
      ix: 0, iy: 0, px: 0, py: 0,
      drag: false
    };
    function pointer(ev) {
      const r = canvas.getBoundingClientRect();
      const sx = canvas.width / r.width;
      const sy = canvas.height / r.height;
      const src = ev.touches ? ev.touches[0] : ev;
      state.tx = (src.clientX - r.left) * sx;
      state.ty = (src.clientY - r.top) * sy;
    }
    canvas.addEventListener("pointerdown", function (ev) {
      state.drag = true;
      canvas.setPointerCapture(ev.pointerId);
      pointer(ev);
    });
    canvas.addEventListener("pointermove", function (ev) {
      if (state.drag) pointer(ev);
    });
    canvas.addEventListener("pointerup", function () { state.drag = false; });
    canvas.addEventListener("pointercancel", function () { state.drag = false; });

    function step() {
      const ex = state.tx - state.x;
      const ey = state.ty - state.y;
      state.ix = Math.max(-80, Math.min(80, state.ix + ex));
      state.iy = Math.max(-80, Math.min(80, state.iy + ey));
      const dx = ex - state.px;
      const dy = ey - state.py;
      state.px = ex;
      state.py = ey;
      const ax = kp() * ex + ki() * state.ix * 0.02 + kd() * dx;
      const ay = kp() * ey + ki() * state.iy * 0.02 + kd() * dy;
      state.vx = state.vx * 0.82 + ax * 0.035;
      state.vy = state.vy * 0.82 + ay * 0.035;
      state.x += state.vx;
      state.y += state.vy;
    }

    function draw() {
      ctx.fillStyle = "#101010";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(255,42,31,.18)";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 36) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 36) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(242,240,234,.35)";
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(state.x, state.y);
      ctx.lineTo(state.tx, state.ty);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#ff2a1f";
      ctx.beginPath();
      ctx.arc(state.tx, state.ty, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#f2f0ea";
      ctx.beginPath();
      ctx.arc(state.x, state.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ff2a1f";
      ctx.beginPath();
      ctx.moveTo(state.x - 18, state.y);
      ctx.lineTo(state.x + 18, state.y);
      ctx.moveTo(state.x, state.y - 18);
      ctx.lineTo(state.x, state.y + 18);
      ctx.stroke();
      const err = Math.hypot(state.tx - state.x, state.ty - state.y);
      ctx.fillStyle = "#ff2a1f";
      ctx.font = "16px IBM Plex Mono, monospace";
      ctx.fillText("SIM  err " + err.toFixed(1) + " px", 14, 26);
      const status = document.getElementById("demo-status");
      if (status) status.textContent = err < 8 ? "HOLDING · SIM" : "TRACKING · SIM";
    }

    function frame() {
      if (!reduceMotion) step();
      else {
        state.x += (state.tx - state.x) * 0.2;
        state.y += (state.ty - state.y) * 0.2;
      }
      draw();
      if (!reduceMotion) requestAnimationFrame(frame);
    }
    if (reduceMotion) {
      canvas.addEventListener("pointerup", function () { frame(); });
      canvas.addEventListener("pointermove", function () { if (state.drag) frame(); });
      frame();
    } else {
      frame();
    }
  }

  const telem = document.getElementById("telem-canvas");
  if (telem) {
    const ctx = telem.getContext("2d");
    const altEl = document.getElementById("t-alt");
    const errEl = document.getElementById("t-err");
    let t = 0;
    function drawTelem() {
      ctx.fillStyle = "#101010";
      ctx.fillRect(0, 0, telem.width, telem.height);
      function trace(color, fn) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x < telem.width; x += 4) {
          const y = fn(x, t);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      trace("#ff2a1f", function (x, time) {
        return 90 + Math.sin((x + time) * 0.03) * 28 + Math.sin((x + time) * 0.011) * 12;
      });
      trace("#f2f0ea", function (x, time) {
        return 160 + Math.cos((x + time) * 0.024) * 22;
      });
      ctx.fillStyle = "#ff2a1f";
      ctx.font = "11px IBM Plex Mono, monospace";
      ctx.fillText("SIM PREVIEW", 12, 18);
      const alt = 12 + Math.sin(t * 0.03) * 0.8;
      const err = 0.12 + Math.abs(Math.sin(t * 0.05)) * 0.2;
      if (altEl) altEl.textContent = alt.toFixed(1) + " m";
      if (errEl) errEl.textContent = err.toFixed(2) + " m";
      t += reduceMotion ? 0 : 2;
      if (!reduceMotion) requestAnimationFrame(drawTelem);
    }
    drawTelem();
  }

  const board = document.getElementById("board-body");
  if (board && !reduceMotion) {
    const rows = [
      ["SIM-ALPHA", "A", 984],
      ["SIM-BRAVO", "B", 961],
      ["SIM-CHARLIE", "C", 940],
      ["SIM-DELTA", "A", 918],
      ["SIM-ECHO", "B", 902]
    ];
    setInterval(function () {
      rows.forEach(function (row) {
        row[2] = Math.max(860, Math.min(999, row[2] + Math.round((Math.random() - 0.45) * 6)));
      });
      rows.sort(function (a, b) { return b[2] - a[2]; });
      board.innerHTML = rows.map(function (row, i) {
        return "<tr><td>" + (i + 1) + "</td><td>" + row[0] + "</td><td>" + row[1] + "</td><td>" + row[2] + "</td></tr>";
      }).join("");
    }, 1800);
  }

  const form = document.getElementById("signup-form");
  const schoolWrap = document.getElementById("school-wrap");
  const teamWrap = document.getElementById("team-wrap");
  const errorBox = document.getElementById("form-error");
  const success = document.getElementById("form-success");

  function selected(name) {
    const el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }
  function syncConditional() {
    const notUc = selected("uc_student") === "no";
    schoolWrap.hidden = !notUc;
    schoolWrap.querySelector("input").required = notUc;
    const haveTeam = selected("team_status") === "have_team";
    teamWrap.hidden = !haveTeam;
    teamWrap.querySelector("input").required = haveTeam;
  }
  if (form) {
    form.addEventListener("change", syncConditional);
    form.addEventListener("input", function () {
      if (!errorBox.hidden) errorBox.hidden = true;
    });
    syncConditional();

    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      errorBox.hidden = true;
      form.classList.remove("shake");
      syncConditional();

      const data = new FormData(form);
      const honey = String(data.get("_honey") || "");
      if (honey) return;

      const payload = {
        full_name: String(data.get("full_name") || "").trim(),
        email: String(data.get("email") || "").trim(),
        uc_student: selected("uc_student"),
        school: String(data.get("school") || "").trim(),
        year: String(data.get("year") || ""),
        major: String(data.get("major") || "").trim(),
        track: String(data.get("track") || ""),
        team_status: selected("team_status"),
        team_name: String(data.get("team_name") || "").trim(),
        experience: String(data.get("experience") || ""),
        portfolio: String(data.get("portfolio") || "").trim(),
        notes: String(data.get("notes") || "").trim(),
        rules_agree: data.get("rules_agree") ? "yes" : "",
        _subject: "New hackathon signup",
        _template: "table",
        _captcha: "false",
        _honey: "",
        _replyto: String(data.get("email") || "").trim()
      };

      const problems = [];
      if (!payload.full_name) problems.push("Full name is required.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) problems.push("A valid email is required.");
      if (!payload.uc_student) problems.push("Say whether you are a UC student.");
      if (payload.uc_student === "no" && !payload.school) problems.push("School is required if you are not a UC student.");
      if (!payload.year) problems.push("Year is required.");
      if (!payload.major) problems.push("Major is required.");
      if (!payload.track) problems.push("Track preference is required.");
      if (!payload.team_status) problems.push("Team status is required.");
      if (payload.team_status === "have_team" && !payload.team_name) problems.push("Team name is required.");
      if (!payload.experience) problems.push("Experience level is required.");
      if (payload.portfolio && !/^https?:\/\//i.test(payload.portfolio)) problems.push("Portfolio URL must start with http:// or https://.");
      if (!payload.rules_agree) problems.push("You must agree to the rules, including the MIT LICENSE requirement.");

      if (problems.length) {
        errorBox.hidden = false;
        errorBox.textContent = problems[0];
        form.classList.add("shake");
        const firstInvalid = form.querySelector(":invalid");
        if (firstInvalid && firstInvalid.focus) firstInvalid.focus();
        return;
      }

      form.classList.add("is-sending");
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        });
        const body = await res.json().catch(function () { return {}; });
        const ok = res.ok && body.success !== false && body.success !== "false";
        if (!ok) {
          throw new Error(body.message || "FormSubmit rejected the request.");
        }
        form.hidden = true;
        success.hidden = false;
        success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      } catch (err) {
        errorBox.hidden = false;
        errorBox.textContent = "Could not send the signup. Email ucdroneclub@gmail.com or try again. " + (err && err.message ? err.message : "");
        form.classList.add("shake");
      } finally {
        form.classList.remove("is-sending");
      }
    });
  }
})();
