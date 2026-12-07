const KEY = "fundmywish";
const money = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
let wishes = load();

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(wishes));
}

// Percent funded, capped at 100 so overfunded wishes still draw a full bar.
function percent(w) {
  return Math.min(100, Math.round((w.saved / w.goal) * 100));
}

function render() {
  const list = document.getElementById("wishes");
  const tpl = document.getElementById("wish");
  const saved = wishes.reduce((s, w) => s + w.saved, 0);
  const goal = wishes.reduce((s, w) => s + w.goal, 0);
  document.getElementById("total").textContent = wishes.length
    ? `${wishes.length} wishes. ${money.format(saved)} saved of ${money.format(goal)}.`
    : "";
  if (!wishes.length) {
    list.innerHTML = '<li class="empty">No wishes yet. Add your first one above.</li>';
    return;
  }
  list.replaceChildren(...wishes.map((w) => {
    const node = tpl.content.firstElementChild.cloneNode(true);
    const p = percent(w);
    node.dataset.id = w.id;
    node.classList.toggle("done", p >= 100);
    node.querySelector("h2").textContent = w.name;
    node.querySelector(".meter").setAttribute("aria-valuenow", p);
    node.querySelector(".meter span").style.width = `${p}%`;
    node.querySelector(".numbers").textContent = p >= 100
      ? `Funded. ${money.format(w.saved)} of ${money.format(w.goal)}.`
      : `${money.format(w.saved)} of ${money.format(w.goal)} (${p}%). ${money.format(w.goal - w.saved)} to go.`;
    return node;
  }));
}

document.getElementById("add").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const goal = Math.floor(Number(form.goal.value));
  const name = form.name.value.trim();
  if (!name || !(goal > 0)) return;
  wishes.push({ id: Date.now().toString(36), name, goal, saved: 0 });
  save(); render(); form.reset(); form.name.focus();
});

document.getElementById("wishes").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = e.target.querySelector("input");
  const amount = Math.floor(Number(input.value));
  const wish = wishes.find((w) => w.id === e.target.closest(".wish").dataset.id);
  if (!wish || !(amount > 0)) return;
  wish.saved += amount;
  save(); render();
});

document.getElementById("wishes").addEventListener("click", (e) => {
  if (!e.target.classList.contains("remove")) return;
  const id = e.target.closest(".wish").dataset.id;
  wishes = wishes.filter((w) => w.id !== id);
  save(); render();
});

render();
