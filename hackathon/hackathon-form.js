(function () {
  "use strict";
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/ucdroneclub@gmail.com";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const form = document.getElementById("signup-form");
  const schoolWrap = document.getElementById("school-wrap");
  const teamWrap = document.getElementById("team-wrap");
  const errorBox = document.getElementById("form-error");
  const success = document.getElementById("form-success");
  const section = document.getElementById("signup");
  if (!form) return;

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
  form.addEventListener("change", syncConditional);
  form.addEventListener("input", function () {
    if (!errorBox.hidden) errorBox.hidden = true;
  });
  syncConditional();

  form.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    errorBox.hidden = true;
    syncConditional();
    const data = new FormData(form);
    if (String(data.get("_honey") || "")) return;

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
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid && firstInvalid.focus) firstInvalid.focus();
      return;
    }

    if (section) section.classList.add("is-sending");
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      const body = await res.json().catch(function () { return {}; });
      const ok = res.ok && body.success !== false && body.success !== "false";
      if (!ok) throw new Error(body.message || "FormSubmit rejected the request.");
      form.hidden = true;
      success.hidden = false;
      success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    } catch (err) {
      errorBox.hidden = false;
      errorBox.textContent = "Could not send the signup. Email ucdroneclub@gmail.com or try again. " + (err && err.message ? err.message : "");
    } finally {
      if (section) section.classList.remove("is-sending");
    }
  });
})();
