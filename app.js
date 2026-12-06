const $ = (id) => document.getElementById(id);

// ---------- Calculator ----------
$("calcBtn").addEventListener("click", () => {
  const balance = parseFloat($("balance").value);
  const riskPct = parseFloat($("riskPct").value);
  const entry = parseFloat($("entry").value);
  const stop = parseFloat($("stop").value);
  const target = parseFloat($("target").value);
  const pointValue = parseFloat($("pointValue").value) || 1;

  const out = $("calcOut");
  const distance = Math.abs(entry - stop);

  if (!balance || !riskPct || !entry || !stop || distance === 0) {
    out.textContent = "Fill in balance, risk %, entry and stop (stop must differ from entry).";
    return;
  }

  const riskAmount = balance * (riskPct / 100);
  const size = riskAmount / (distance * pointValue);

  let text = `Risk: ${riskAmount.toFixed(2)} | Stop distance: ${distance} | Size: ${size.toFixed(2)} units`;
  if (target) {
    const rr = Math.abs(target - entry) / distance;
    text += ` | R:R ${rr.toFixed(2)}`;
  }
  out.textContent = text;
});

// ---------- Storage ----------
const KEY = "riskdesk.trades";

function loadTrades() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}
function saveTrades(trades) {
  localStorage.setItem(KEY, JSON.stringify(trades));
}

// ---------- Stats ----------
function renderStats() {
  const trades = loadTrades();
  const wins = trades.filter((t) => t.r > 0).length;
  const total = trades.reduce((sum, t) => sum + t.r, 0);

  $("sTrades").textContent = trades.length;
  $("sWin").textContent = trades.length ? Math.round((wins / trades.length) * 100) + "%" : "0%";
  $("sR").textContent = total.toFixed(2);
}

// ---------- Journal ----------
function renderTrades() {
  const trades = loadTrades();
  const body = $("tradeRows");
  body.innerHTML = "";

  trades.forEach((t, i) => {
    const tr = document.createElement("tr");
    const cells = [t.date, t.symbol, t.dir, t.r, t.notes];
    cells.forEach((val, idx) => {
      const td = document.createElement("td");
      td.textContent = val;
      if (idx === 3) td.className = t.r >= 0 ? "pos" : "neg";
      tr.appendChild(td);
    });
    const del = document.createElement("td");
    const btn = document.createElement("button");
    btn.className = "link";
    btn.textContent = "delete";
    btn.addEventListener("click", () => {
      const all = loadTrades();
      all.splice(i, 1);
      saveTrades(all);
      renderTrades();
    });
    del.appendChild(btn);
    tr.appendChild(del);
    body.appendChild(tr);
  });

  renderStats();
}

$("addTrade").addEventListener("click", () => {
  const r = parseFloat($("jR").value);
  if (Number.isNaN(r)) return;
  const trades = loadTrades();
  trades.unshift({
    date: new Date().toISOString().slice(0, 10),
    symbol: $("jSymbol").value.trim() || "-",
    dir: $("jDir").value,
    r,
    notes: $("jNotes").value.trim(),
  });
  saveTrades(trades);
  $("jR").value = "";
  $("jNotes").value = "";
  renderTrades();
});

renderTrades();