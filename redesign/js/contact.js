/* Contact form, no backend. Rewards early (progress + ticks as you type), punishes late
   (errors only after you leave a field or press send), the outline closes when everything is ready.
   Send opens the visitor's mail app with the message filled in, and shows the address as text. */
{
  const { data, esc } = window.Site;
  const card = document.querySelector(".card-f"), form = card.querySelector("form");
  const rect = card.querySelector(".outline rect");
  const F = {
    name: { el: form.elements.name, ok: (v) => v.trim().length >= 2, msg: "Please add your name, even just a first name." },
    email: { el: form.elements.email, ok: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: "That email looks incomplete. Check for the @ and the domain." },
    message: { el: form.elements.message, ok: (v) => v.trim().length >= 10, msg: "A sentence or two is plenty. At least 10 characters." },
  };
  const touched = new Set();
  const counter = document.getElementById("count");

  function sizeOutline() {
    const r = card.getBoundingClientRect();
    rect.setAttribute("width", r.width - 1); rect.setAttribute("height", r.height - 1);
    const len = 2 * (r.width + r.height);
    rect.style.strokeDasharray = len; rect.dataset.len = len; update();
  }
  function update() {
    let done = 0;
    for (const [k, f] of Object.entries(F)) {
      const good = f.ok(f.el.value), box = f.el.closest(".field");
      box.classList.toggle("valid", good);
      if (good) box.classList.remove("bad");
      else if (touched.has(k) && f.el.value) box.classList.add("bad");
      done += good;
    }
    const len = +rect.dataset.len || 0;
    rect.style.strokeDashoffset = len * (1 - done / 3);
    card.classList.toggle("ready", done === 3);
    document.getElementById("meter").textContent = done === 3 ? "Ready to send" : `${done} of 3 done`;
    counter.textContent = `${form.elements.message.value.length} / 600`;
  }
  for (const [k, f] of Object.entries(F)) {
    f.el.addEventListener("input", update);
    f.el.addEventListener("blur", () => { touched.add(k); update(); f.el.closest(".field").querySelector(".err").textContent = f.msg; });
    f.el.closest(".field").querySelector(".err").textContent = f.msg;
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let first = null;
    for (const [k, f] of Object.entries(F)) {
      touched.add(k);
      if (!f.ok(f.el.value)) {
        const box = f.el.closest(".field");
        box.classList.add("bad"); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
        first = first || f.el;
      }
    }
    update();
    if (first) { first.focus(); return; }
    const to = card.dataset.to;
    const subject = `Hello from ${form.elements.name.value.trim()}`;
    const body = `${form.elements.message.value.trim()}\n\n${form.elements.name.value.trim()} (${form.elements.email.value.trim()})`;
    const a = document.createElement("a");
    a.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    a.click();
    card.classList.add("sent");
  });
  document.getElementById("copy").addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText(card.dataset.to); e.target.textContent = "Copied"; } catch (err) { e.target.textContent = "Select it above"; }
  });
  document.getElementById("again").addEventListener("click", () => { form.reset(); touched.clear(); card.classList.remove("sent"); requestAnimationFrame(sizeOutline); });

  data("contact").then((c) => {
    card.dataset.to = c.email;
    document.querySelectorAll("[data-email-text]").forEach((el) => (el.textContent = c.email));
    document.getElementById("note").textContent = c.note;
    document.getElementById("info").innerHTML = `
      <dt>Email</dt><dd><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></dd>
      <dt>Based at</dt><dd>${esc(c.location)}</dd>
      <dt>Elsewhere</dt><dd><a href="${esc(c.linkedin)}">LinkedIn</a> · <a href="${esc(c.github)}">GitHub</a></dd>`;
  });
  new ResizeObserver(sizeOutline).observe(card);
  sizeOutline();
}
