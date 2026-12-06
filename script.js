/* Registration form (join.html only) */
/* Paste your Google Apps Script web app URL here (see apps-script.gs) */
const CONFIG = { ENDPOINT: "https://script.google.com/macros/s/AKfycbzg2Atv1YiPkk7XCHvBtIpz-9XRPpPrVihaHfuV5aeXyAwH8vwkPKL71k2Q1GyxTuux/exec" };   // e.g. "https://script.google.com/macros/s/AKfy.../exec"

const form = document.getElementById("form");
if (form) {
  const $ = s => document.querySelector(s);
  const msg = $("#msg"), go = $("#go"), back = $("#back"), stage = $("#stage");
  const panes = [...form.querySelectorAll(".pane")], bars = form.querySelectorAll(".prog i");
  let step = 0, sending = false;

  const toEn = s => s.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));   // Arabic digits -> English digits
  const cleanPhone = v => toEn(v).replace(/[\s.-]/g, "");

  function check(n) {
    const f = form.elements, bad = [];
    if (n === 0) {
      if (f.full_name.value.trim().length < 3) bad.push(f.full_name);
      if (!toEn(f.student_id.value).trim()) bad.push(f.student_id);
      if (!/^(0|\+213)[5-7]\d{8}$/.test(cleanPhone(f.phone.value))) bad.push(f.phone);   // Algerian numbers
      if (f.email.value && !/^\S+@\S+\.\S+$/.test(f.email.value)) bad.push(f.email);
      if (!f.level.value) bad.push(f.level);
    } else {
      if (!f.field.value) bad.push(f.field);
      if (!f.experience.value) bad.push(f.experience);
      if (!f.agree.checked) bad.push(f.agree);
    }
    return bad;
  }

  function labels() {
    stage.textContent = t(step ? "st2" : "st1");
    go.textContent = t(sending ? "sending" : step ? "submit" : "next");
  }
  function show(n, focus) {
    step = n;
    panes.forEach((p, i) => p.hidden = i !== n);
    bars.forEach((b, i) => b.classList.toggle("on", i <= n));
    back.hidden = !n; msg.textContent = ""; labels();
    if (focus) panes[n].querySelector("input,select")?.focus({preventScroll: true});
  }
  document.addEventListener("langchange", () => { msg.textContent = ""; labels(); });
  back.addEventListener("click", () => show(0, true));
  form.addEventListener("input", e => e.target.classList.remove("invalid"));
  labels();   // fill the button and step title on first load (i18n.js fires langchange before this script listens)

  form.addEventListener("submit", async e => {
    e.preventDefault(); msg.textContent = "";
    form.querySelectorAll(".invalid").forEach(i => i.classList.remove("invalid"));
    const bad = check(step);
    if (bad.length) { bad.forEach(b => b.classList.add("invalid")); bad[0].focus(); msg.textContent = t("err_fix"); return; }
    if (step === 0) return show(1, true);

    const f = form.elements, data = {
      full_name: f.full_name.value.trim(), student_id: toEn(f.student_id.value).trim(),
      phone: cleanPhone(f.phone.value), email: f.email.value.trim(), level: f.level.value,
      field: f.field.value, experience: f.experience.value, skills: f.skills.value.trim(), notes: f.notes.value.trim(),
      created_at: new Date().toISOString()
    };
    sending = true; go.disabled = true; labels();
    try {
      if (CONFIG.ENDPOINT) {
        const r = await fetch(CONFIG.ENDPOINT, {
          method: "POST",
          headers: {"Content-Type": "text/plain;charset=utf-8"},   // avoids a CORS preflight request
          body: JSON.stringify(data)
        });
        const j = await r.json();
        if (!j.ok) throw new Error(j.error);
      } else {   // Demo mode: saved in this browser only
        try {
          const all = JSON.parse(localStorage.getItem("valence_regs") || "[]");
          all.push(data); localStorage.setItem("valence_regs", JSON.stringify(all));
        } catch (e2) {}
        const h = $("#done h3"); h.dataset.i18n = "d_demo"; h.textContent = t("d_demo");
      }
      form.hidden = true;
      $("#doneName").textContent = data.full_name; $("#done").hidden = false;
    } catch (err) {
      msg.textContent = err.message === "duplicate" ? t("err_dup") : t("err_net");
      sending = false; go.disabled = false; labels();
    }
  });
}
