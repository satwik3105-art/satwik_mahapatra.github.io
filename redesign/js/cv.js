/* CV: timeline from data/cv.json; the waves drift and the ship sails down the timeline. */
{
  const { data, esc, observe, reduce } = window.Site;

  // line-drawn waves: several sine rows, each drifting at its own speed
  const svg = document.querySelector(".waves");
  const rows = 6;
  function draw(t) {
    const w = 1600, h = 300;
    let out = "";
    for (let r = 0; r < rows; r++) {
      const y0 = 40 + r * 44, amp = 8 + r * 2.2, k = (Math.PI * 2) / (300 - r * 18), ph = t * (0.0006 + r * 0.00012) + r * 1.7;
      let d = `M0 ${y0}`;
      for (let x = 0; x <= w; x += 16) d += ` L${x} ${(y0 + Math.sin(x * k + ph) * amp).toFixed(1)}`;
      out += `<path d="${d}"/>`;
    }
    svg.innerHTML = out;
  }
  draw(0);
  if (!reduce) { const loop = (t) => { draw(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

  data("cv").then((cv) => {
    // skip the unfilled placeholder entry rather than show template text
    const legs = cv.timeline.filter((e) => !/^add details/i.test(e.description || ""));
    document.getElementById("legs").innerHTML = legs.map((e) => `<article class="leg" data-reveal>
        <span class="yr">${esc(e.year)}</span>
        <div><h2>${esc(e.title)}</h2>${e.org ? `<p class="org">${esc(e.org)}</p>` : ""}<p>${esc(e.description)}</p><span class="kind">${esc(e.category)}</span></div>
      </article>`).join("");
    document.querySelectorAll("a[data-pdf]").forEach((a) => (a.href = cv.pdfUrl));
    observe();
  });
}
