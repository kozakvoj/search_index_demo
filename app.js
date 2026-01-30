const pages = {
  home: {
    label: "Home",
    keywords: ["crawler", "web", "odkazy"],
    links: ["sport", "skola", "hry"],
  },
  sport: {
    label: "Sport",
    keywords: ["beh", "fotbal", "trenink"],
    links: ["zdravi", "stadion"],
  },
  skola: {
    label: "Skola",
    keywords: ["ucitel", "trida", "ukoly"],
    links: ["knihovna", "laborator"],
  },
  hry: {
    label: "Hry",
    keywords: ["logika", "mise", "skore"],
    links: ["turnaj"],
  },
  zdravi: {
    label: "Zdravi",
    keywords: ["spanek", "jidlo", "energie"],
    links: [],
  },
  stadion: {
    label: "Stadion",
    keywords: ["tribuna", "signal", "vstup"],
    links: ["mapa"],
  },
  knihovna: {
    label: "Knihovna",
    keywords: ["cteni", "ticho", "zalozky"],
    links: ["mapa"],
  },
  laborator: {
    label: "Laborator",
    keywords: ["pokus", "mereni", "bubliny"],
    links: ["mapa"],
  },
  turnaj: {
    label: "Turnaj",
    keywords: ["tym", "cas", "odmena"],
    links: [],
  },
  mapa: {
    label: "Mapa",
    keywords: ["navigace", "plan", "sipky"],
    links: [],
  },
};

const graph = document.getElementById("graph");
const toVisitBody = document.getElementById("toVisitBody");
const visitedBody = document.getElementById("visitedBody");
const keywordsBody = document.getElementById("keywordsBody");

const state = {
  nodes: {},
  toVisit: new Set(),
  visited: new Set(),
  current: null,
};

const positions = {};

function createBubble(id, x, y) {
  const page = pages[id];
  const bubble = document.createElement("button");
  bubble.className = "bubble to-visit";
  bubble.textContent = page.label;
  bubble.style.left = `${x}px`;
  bubble.style.top = `${y}px`;
  bubble.addEventListener("click", () => visitPage(id));
  graph.appendChild(bubble);
  requestAnimationFrame(() => bubble.classList.add("is-visible"));
  state.nodes[id] = bubble;
}

function updateTables() {
  toVisitBody.innerHTML = "";
  visitedBody.innerHTML = "";

  [...state.toVisit].forEach((id) => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${pages[id].label}</td><td>cekani</td>`;
    toVisitBody.appendChild(row);
  });

  [...state.visited].forEach((id) => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${pages[id].label}</td><td>ano</td>`;
    visitedBody.appendChild(row);
  });
}

function addKeywords(id) {
  const row = document.createElement("tr");
  row.innerHTML = `<td>${pages[id].label}</td><td>${pages[id].keywords.join(
    ", "
  )}</td>`;
  keywordsBody.appendChild(row);
}

function placeChildren(parentId, childIds) {
  const parentPos = positions[parentId];
  const radius = 140;
  const angleStep = (Math.PI * 2) / Math.max(childIds.length, 1);

  childIds.forEach((childId, index) => {
    if (positions[childId]) {
      return;
    }
    const angle = angleStep * index;
    const x = parentPos.x + radius * Math.cos(angle);
    const y = parentPos.y + radius * Math.sin(angle);
    positions[childId] = {
      x: Math.max(40, Math.min(x, graph.clientWidth - 140)),
      y: Math.max(40, Math.min(y, graph.clientHeight - 80)),
    };
    createBubble(childId, positions[childId].x, positions[childId].y);
  });
}

function setCurrent(id) {
  if (state.current && state.nodes[state.current]) {
    state.nodes[state.current].classList.remove("current");
  }
  state.current = id;
  state.nodes[id].classList.add("current");
}

function visitPage(id) {
  if (!state.toVisit.has(id)) {
    return;
  }

  state.toVisit.delete(id);
  state.visited.add(id);

  const bubble = state.nodes[id];
  bubble.classList.remove("to-visit");
  bubble.classList.add("visited");
  setCurrent(id);

  addKeywords(id);

  const links = pages[id].links;
  const newLinks = [];
  links.forEach((linkId) => {
    if (!state.visited.has(linkId) && !state.toVisit.has(linkId)) {
      state.toVisit.add(linkId);
      newLinks.push(linkId);
    }
  });

  if (newLinks.length > 0) {
    placeChildren(id, newLinks);
  }

  updateTables();
}

function initTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      panels.forEach((panel) => panel.classList.remove("is-active"));
      btn.classList.add("is-active");
      document.getElementById(btn.dataset.tab).classList.add("is-active");
    });
  });
}

function init() {
  initTabs();
  const startId = "home";
  const centerX = graph.clientWidth / 2 - 40;
  const centerY = graph.clientHeight / 2 - 20;
  positions[startId] = { x: centerX, y: centerY };
  createBubble(startId, centerX, centerY);
  state.toVisit.add(startId);
  updateTables();
}

window.addEventListener("load", init);
