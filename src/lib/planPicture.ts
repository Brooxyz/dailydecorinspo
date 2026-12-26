// A picture of the plan to save or send (1080 x 1350), drawn in the browser: nothing leaves the visitor's device.
type Thumb = { src: string; label: string };

const load = (src: string) => new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

/** the plan without its buttons, focus rings and page colors */
function plain(svg: SVGSVGElement, w: number, h: number): string {
  const c = svg.cloneNode(true) as SVGSVGElement, css = getComputedStyle(svg);
  c.querySelectorAll("[data-ui], .ring, title").forEach((n) => n.remove());
  c.removeAttribute("class");
  c.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  c.setAttribute("width", String(w));
  c.setAttribute("height", String(h));
  c.setAttribute("font-family", "Arial, Helvetica, sans-serif");
  return new XMLSerializer().serializeToString(c).replace(/var\((--[\w-]+)\)/g, (_, v) => css.getPropertyValue(v).trim() || "#fff");
}

export async function planPicture(svg: SVGSVGElement, title: string, sub: string, thumbs: Thumb[]): Promise<Blob | null> {
  const W = 1080, H = 1350, c = document.createElement("canvas"), g = c.getContext("2d");
  if (!g) return null;
  c.width = W; c.height = H;
  const css = getComputedStyle(svg), color = (v: string) => css.getPropertyValue(v).trim(); // the site palette, globals.css
  g.fillStyle = color("--well"); g.fillRect(0, 0, W, H);
  g.fillStyle = color("--ink-fixed"); g.textAlign = "center";
  g.font = "700 58px Arial, Helvetica, sans-serif"; g.fillText(title, W / 2, 92);
  g.font = "400 32px Arial, Helvetica, sans-serif"; g.fillText(sub, W / 2, 144);
  const card = (x: number, y: number, w: number, h: number, r: number) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  const list = thumbs.slice(0, 7), planH = list.length ? 830 : 1080;
  card(40, 180, W - 80, planH, 28);
  const vb = svg.viewBox.baseVal, k = Math.min((W - 120) / vb.width, (planH - 30) / vb.height), pw = vb.width * k, ph = vb.height * k;
  const plan = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(plain(svg, Math.round(pw), Math.round(ph)))}`);
  if (!plan) return null;
  g.drawImage(plan, (W - pw) / 2, 180 + (planH - ph) / 2, pw, ph);
  const size = Math.min(150, (W - 80 - (list.length - 1) * 14) / Math.max(1, list.length)), x0 = (W - list.length * size - (list.length - 1) * 14) / 2;
  const pics = await Promise.all(list.map((t) => load(t.src)));
  g.font = "400 21px Arial, Helvetica, sans-serif";
  list.forEach((t, n) => {
    const x = x0 + n * (size + 14), y = 1036, i = pics[n];
    card(x, y, size, size, 16);
    if (i) { const q = Math.min((size - 18) / i.naturalWidth, (size - 18) / i.naturalHeight); g.drawImage(i, x + (size - i.naturalWidth * q) / 2, y + (size - i.naturalHeight * q) / 2, i.naturalWidth * q, i.naturalHeight * q); }
    g.fillStyle = color("--ink-fixed"); g.fillText(t.label, x + size / 2, y + size + 32, size + 10);
  });
  g.fillStyle = color("--ink-fixed"); g.font = "600 30px Arial, Helvetica, sans-serif";
  g.fillText("Plan your own room: thedailydecorinspo.com/room-planner", W / 2, 1306);
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}
