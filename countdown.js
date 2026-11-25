// Aftellen tot de release en inschrijven voor een mail zodra de shop opengaat.
(() => {
  const { t } = I18N;

  // ---------- aftellen ----------
  // Release: 19 februari 2027 om middernacht, Belgische tijd (wintertijd, UTC+1)
  const LAUNCH = new Date("2027-02-19T00:00:00+01:00").getTime();
  const box = document.querySelector(".countdown");
  const open = document.querySelector(".cd-open");
  const parts = {
    d: box.querySelector(".cd-d"),
    h: box.querySelector(".cd-h"),
    m: box.querySelector(".cd-m"),
    s: box.querySelector(".cd-s"),
  };
  const two = (n) => String(n).padStart(2, "0");
  let timer;

  function tick() {
    const left = Math.max(0, LAUNCH - Date.now());
    const sec = Math.floor(left / 1000);
    const d = Math.floor(sec / 86400);
    const h = Math.floor(sec / 3600) % 24;
    const m = Math.floor(sec / 60) % 60;
    const s = sec % 60;
    parts.d.textContent = d;
    parts.h.textContent = two(h);
    parts.m.textContent = two(m);
    parts.s.textContent = two(s);
    box.setAttribute("aria-label", t("cd.label", { d, h, m }));
    if (left === 0) {
      clearInterval(timer);
      box.hidden = true;
      open.hidden = false;
    }
  }
  tick();
  timer = setInterval(tick, 1000);
  document.addEventListener("langchange", tick);

  // ---------- inschrijven ----------
  // Via Web3Forms, net als het boekingsformulier: elke inschrijving komt als mail in de mailbox van de band.
  const ACCESS_KEY = "214bb089-49a6-48bf-bbab-867059800293";
  const form = document.querySelector(".signup");
  const status = form.querySelector(".signup-status");
  const button = form.querySelector("button");
  let state = ""; // sleutel van de melding die getoond wordt, zodat ze mee vertaalt

  const show = (key) => { state = key; status.textContent = key ? t(key) : ""; };
  document.addEventListener("langchange", () => show(state));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) return show("cd.missing");
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return; // ingevuld door een robot

    button.disabled = true;
    show("cd.sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: "Inschrijving shop-launch: " + data.email,
          from_name: "Best Parts website",
          email: data.email,
          Taal: I18N.lang,
          message: "Wil een mail krijgen zodra de shop opengaat.",
        }),
      });
      const out = await res.json();
      if (!res.ok || !out.success) throw new Error(out.message || res.status);
      form.classList.add("sent");
      show("cd.thanks");
    } catch (err) {
      button.disabled = false;
      show("cd.error");
    }
  });
})();
