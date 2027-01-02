(async function () {
  const { esc, fmt, get, typo, param } = S;
  const app = document.getElementById("app");
  const outings = await get("campus");
  const o = outings.find((x) => x.id === param("id")) || outings[0];
  const fix = (s) => String(s || "").replace(/''/g, "'");
  
  const isOuting = document.body.dataset.page === "outing";
  app.innerHTML = `
    <section class="photo-open" data-dark><img src="${esc(o.cover)}" alt=""><div class="open-title"><p class="open-kind">${isOuting ? fmt(o.date) : "Campus"}</p><h1>${isOuting ? typo(esc(fix(o.title))) : "Campus and around"}</h1>${isOuting ? "" : `<p class="open-meta">${typo(esc(fix(o.summary)))}</p>`}</div></section>
    <main id="main" class="${isOuting ? "read" : "page"}" style="padding-top:clamp(56px,9vh,104px)">
      ${isOuting ? typo(fix(o.body)) : outings.map((x) => `<section class="group"><h2>${esc(fix(x.title))}<small>${fmt(x.date)}</small></h2><div><p style="margin:0 0 16px;max-width:36em;color:var(--quiet)">${typo(esc(fix(x.summary)))} <a href="outing.html?id=${encodeURIComponent(x.id)}">Read the note</a></p><div class="gallery">${(x.photos || [{ src: x.cover }]).map((ph) => { const src = typeof ph === "string" ? ph : ph.src, cap = typeof ph === "string" ? "" : ph.caption || ""; return `<button type="button" data-src="${esc(src)}" aria-label="Open photo${cap ? ": " + esc(cap) : ""}"><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy"></button>`; }).join("")}</div></div></section>`).join("")}
    </main>`;
  document.querySelector(".bar").classList.add("on-photo");
  const ph = app.querySelector(".photo-open");
  addEventListener("scroll", () => { const r = ph.getBoundingClientRect(); ph.style.setProperty("--p", Math.min(1, Math.max(0, -r.top / r.height))); document.querySelector(".bar").classList.toggle("on-photo", r.bottom > 40); }, { passive: true });
  const box = document.createElement("div"); box.className = "box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Photo");
  box.innerHTML = '<button class="box-x" type="button" aria-label="Close">×</button><div class="box-in"></div>'; document.body.append(box);
  let back = null; const close = () => { box.classList.remove("is-open"); document.body.style.overflow = ""; back && back.focus(); };
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".box-x")) close(); });
  addEventListener("keydown", (e) => e.key === "Escape" && box.classList.contains("is-open") && close());
  app.addEventListener("click", (e) => { const b = e.target.closest("[data-src]"); if (!b) return; back = b; box.querySelector(".box-in").innerHTML = `<img src="${b.dataset.src}" alt="">`; box.classList.add("is-open"); document.body.style.overflow = "hidden"; box.querySelector(".box-x").focus(); });
  S.footer(); S.reveal(app); S.ready();
})();
