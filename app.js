const $ = (s) => document.querySelector(s),
  all = (s) => document.querySelectorAll(s);
const img = (n, c = "", a = "") => `<img class="${c}" src="img/${n}.jpg" alt="${a}">`;
const list = (a) => "<ul>" + a.map((x) => `<li>${x}</li>`).join("") + "</ul>";
function open_(h) {
  $("#modal").innerHTML = h + '<form method="dialog"><button>Fermer</button></form>';
  $("#modal").showModal();
}
function tilt() {
  all(".tilt,.card").forEach((e) => {
    e.onpointermove = (v) => {
      if (v.pointerType != "mouse") return;
      const r = e.getBoundingClientRect(),
        x = (v.clientX - r.left) / r.width - 0.5,
        y = (v.clientY - r.top) / r.height - 0.5;
      e.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale(1.02)`;
    };
    e.onpointerleave = () => (e.style.transform = "");
  });
}
EXPERIENCES.forEach((x) => {
  const b = document.createElement("button");
  b.className = "card";
  b.innerHTML =
    img(x.img, "", x.title) +
    `<div class="pad">${img(x.logo, "logo-org", x.org)}<h3>${x.title}</h3><p>${x.date}</p><p>${x.sum}</p></div>`;
  b.onclick = () =>
    open_(
      `<h3>${x.title}</h3><p>${x.org}<br>${x.date}</p>${list(x.tasks)}<p><b>Compétences :</b> ${x.skills}</p><p><b>Outils :</b> ${x.tools}</p>${x.extra ? img(x.extra) : ""}`,
    );
  $(x.logo == "congo" ? "#exp-congo" : "#exp-alima").append(b);
});
const VIEWS = {
  Accueil:
    '<i style="width:60%"></i><div class="row"><i style="flex:1;height:60px"></i><i style="flex:1;height:60px"></i><i style="flex:1;height:60px"></i></div>',
  Inscription: '<i></i><i></i><i></i><i style="width:35%;background:#ffab2e"></i>',
  Notes:
    "<table><tr><td>Élève fictif A<td>14/20<tr><td>Élève fictif B<td>12/20<tr><td>Élève fictif C<td>16/20</table>",
};
function chips(box, names, fn) {
  names.forEach((n, i) => {
    const b = document.createElement("button");
    b.textContent = n;
    b.onclick = () => {
      [...box.children].forEach((c) => c.classList.toggle("on", c == b));
      fn(n);
    };
    box.append(b);
    if (!i) b.click();
  });
}
function projects(cat) {
  $("#proj").innerHTML = "";
  PROJECTS.filter((p) => cat == "Tous" || p.cat == cat).forEach((p) => {
    const d = document.createElement("article");
    d.className = "card";
    d.innerHTML = `<div class="mock">${p.mock ? '<div class="row"></div><div class="view"></div>' : `<b>${p.title}</b><i style="height:60px"></i><i style="width:70%"></i><i style="width:45%"></i>`}</div><div class="pad"><h3>${p.title}</h3><p>${p.desc}</p><div class="row"><button class="more">Découvrir le projet</button></div></div>`;
    if (p.mock)
      chips(
        d.querySelector(".mock .row"),
        Object.keys(VIEWS),
        (n) => (d.querySelector(".view").innerHTML = VIEWS[n]),
      );
    d.querySelector(".more").onclick = () =>
      open_(
        `<h3>${p.title}</h3><p><b>Objectif :</b> ${p.goal}</p>${list(p.feat)}${p.url ? `<p><a class="btn main" href="${p.url}" target="_blank" rel="noopener">Visiter le site</a></p>` : '<p class="mute">Lien à venir.</p>'}`,
      );
    $("#proj").append(d);
  });
  tilt();
}
chips($("#filters"), ["Tous", ...new Set(PROJECTS.map((p) => p.cat))], projects);
const ABOUT = {
  Développement: ["⌨", "Conception et réalisation de solutions numériques."],
  "Réseaux et télécoms": ["📡", "Connectivité et terrain, acquis en stage."],
  "Gestion numérique": ["🗂", "Organisation des données et des processus."],
  Outils: ["🧰", "Outils mobilisés dans mes activités."],
};
chips($("#tabs"), Object.keys(SKILLS), (n) => {
  $("#skills").innerHTML = SKILLS[n]
    .map(
      (s) =>
        `<div class="card pad"><h3>${ABOUT[n][0]} <span>${s}</span></h3><p>${ABOUT[n][1]}</p></div>`,
    )
    .join("");
  tilt();
});
$("#certs").innerHTML = CERTS.map(
  (c) =>
    `<div class="card pad"><h3>${c[1]}</h3><p>${c[0]}</p>${c[2] ? `<a href="${c[2]}" target="_blank">Voir le justificatif</a>` : "<p>Justificatif à ajouter</p>"}</div>`,
).join("");
const L = [
  ["WhatsApp", CONTACT.whatsapp && "https://wa.me/" + CONTACT.whatsapp],
  ["LinkedIn", CONTACT.linkedin],
  ["GitHub", CONTACT.github],
  ["E-mail", CONTACT.email && "mailto:" + CONTACT.email],
];
all(".links").forEach(
  (e) =>
    (e.innerHTML = L.map(([n, u]) =>
      u
        ? `<a class="btn" href="${u}" target="_blank" rel="noopener">${n}</a>`
        : `<span class="btn mute">${n} à venir</span>`,
    ).join("")),
);
$("#form").onsubmit = async (e) => {
  e.preventDefault();
  const f = new FormData(e.target),
    s = $("#status");
  if (CONTACT.formEndpoint) {
    s.textContent = "Envoi en cours…";
    try {
      const r = await fetch(CONTACT.formEndpoint, {
        method: "POST",
        body: f,
        headers: { Accept: "application/json" },
      });
      if (!r.ok) throw 0;
      e.target.reset();
      s.textContent = "✅ Message envoyé. Merci !";
    } catch {
      s.textContent = "Envoi impossible. Vérifiez votre connexion puis réessayez.";
    }
  } else if (CONTACT.email) {
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(f.get("objet"))}&body=${encodeURIComponent(f.get("message") + "\n\n" + f.get("nom") + " " + f.get("email"))}`;
    s.textContent = "Terminez l’envoi dans votre messagerie.";
  } else s.textContent = "Formulaire pas encore relié : le message n’a pas été envoyé.";
};
$("#theme").onclick = () => {
  const r = document.documentElement;
  r.dataset.theme = r.dataset.theme == "dark" ? "light" : "dark";
};
$("#burger").onclick = () => $("#menu").classList.toggle("open");
$("#menu").onclick = () => $("#menu").classList.remove("open");
const io = new IntersectionObserver(
  (es) =>
    es.forEach((x) => {
      if (!x.isIntersecting) return;
      x.target.classList.add("in");
      x.target.querySelectorAll("[data-n]").forEach((b) => {
        let i = 0;
        const t = setInterval(() => {
          b.textContent = ++i + (b.dataset.s || "");
          if (i >= b.dataset.n) clearInterval(t);
        }, 200);
      });
      io.unobserve(x.target);
    }),
  { threshold: 0.08 },
);
all(".rv").forEach((e) => io.observe(e));
let r = 0,
  c = 0,
  del = false;
(function type() {
  const w = t_(ROLES[r]);
  c = Math.min(c, w.length) + (del ? -1 : 1);
  $("#role").textContent = w.slice(0, c);
  let t = del ? 30 : 60;
  if (c == w.length) {
    del = true;
    t = 1600;
  } else if (!c) {
    del = false;
    r = (r + 1) % ROLES.length;
  }
  setTimeout(type, t);
})();
addEventListener("scroll", () => {
  $("#bar").style.width = (scrollY / (document.body.scrollHeight - innerHeight)) * 100 + "%";
  $("#net").style.transform = `translateY(${scrollY * 0.3}px)`;
});
addEventListener("pointermove", (e) => {
  $("#dot").style.left = e.clientX + "px";
  $("#dot").style.top = e.clientY + "px";
});
const cv = $("#net"),
  g = cv.getContext("2d"),
  calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
(function draw(t = 0) {
  const W = (cv.width = cv.clientWidth),
    H = (cv.height = cv.clientHeight);
  for (let k = 0; k < 7; k++) {
    const y = (x) => (H * (k + 1)) / 8 + Math.sin(x / 220 + k) * 60;
    g.strokeStyle = "#2bb3e855";
    g.beginPath();
    for (let x = 0; x <= W; x += 20) g.lineTo(x, y(x));
    g.stroke();
    const p = (t / 6 + k * 317) % W;
    g.fillStyle = "#ffab2e";
    g.beginPath();
    g.arc(p, y(p), 3, 0, 7);
    g.fill();
  }
  if (!calm) requestAnimationFrame(draw);
})();
tilt();
