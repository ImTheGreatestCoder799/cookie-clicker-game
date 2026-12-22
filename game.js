const upgrades = [
  { id: "cursor", name: "Auto Clicker", description: "+1 cookie every second", icon: "👆", baseCost: 15, owned: 0, cps: 1 },
  { id: "rolling-pin", name: "Rolling Pin", description: "+1 cookie per click", icon: "🥖", baseCost: 50, owned: 0, click: 1 },
  { id: "oven", name: "Copper Oven", description: "+5 cookies every second", icon: "🔥", baseCost: 250, owned: 0, cps: 5 },
  { id: "bakery", name: "Bakery", description: "+20 cookies every second", icon: "🏠", baseCost: 1500, owned: 0, cps: 20 },
  { id: "factory", name: "Cookie Factory", description: "+100 cookies every second", icon: "🏭", baseCost: 8000, owned: 0, cps: 100 },
  { id: "chocolate-chips", name: "Chocolate Chips", description: "+5 cookies per click", icon: "🍫", baseCost: 12000, owned: 0, click: 5 },
  { id: "delivery-bike", name: "Delivery Bike", description: "+250 cookies every second", icon: "🚲", baseCost: 25000, owned: 0, cps: 250 },
  { id: "sugar-mill", name: "Sugar Mill", description: "+600 cookies every second", icon: "⚙️", baseCost: 60000, owned: 0, cps: 600 },
  { id: "golden-whisk", name: "Golden Whisk", description: "+25 cookies per click", icon: "🥄", baseCost: 100000, owned: 0, click: 25 },
  { id: "cookie-airship", name: "Cookie Airship", description: "+1,500 cookies every second", icon: "🎈", baseCost: 250000, owned: 0, cps: 1500 },
  { id: "moon-bakery", name: "Moon Bakery", description: "+4,000 cookies every second", icon: "🌙", baseCost: 700000, owned: 0, cps: 4000 },
  { id: "rainbow-sprinkles", name: "Rainbow Sprinkles", description: "+100 cookies per click", icon: "🌈", baseCost: 1200000, owned: 0, click: 100 },
  { id: "cookie-portal", name: "Cookie Portal", description: "+12,000 cookies every second", icon: "🌀", baseCost: 3000000, owned: 0, cps: 12000 },
  { id: "cookie-planet", name: "Cookie Planet", description: "+50,000 cookies every second", icon: "🪐", baseCost: 10000000, owned: 0, cps: 50000 }
];

const state = {
  cookies: 0,
  totalCookies: 0,
  clickPower: 1,
  cps: 0,
  upgrades
};

const els = {
  count: document.querySelector("#cookie-count"),
  cps: document.querySelector("#cps-count"),
  clickPower: document.querySelector("#click-power"),
  cookieButton: document.querySelector("#cookie-button"),
  upgradeList: document.querySelector("#upgrade-list"),
  levelBadge: document.querySelector("#level-badge"),
  toast: document.querySelector("#toast"),
  resetButton: document.querySelector("#reset-button"),
  musicToggle: document.querySelector("#music-toggle")
};

let audioContext;
let musicTimer;
let musicStep = 0;
let musicEnabled = true;
let musicGain;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  audioContext ??= new AudioContextClass();
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

function playTone(frequency, duration, volume, type = "sine") {
  const context = getAudioContext();
  if (!context) return;

  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const start = context.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + 0.025);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope);
  envelope.connect(musicGain || context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playMusicStep() {
  const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 698.46, 880, 1174.66, 880, 698.46, 659.25, 783.99, 987.77, 1318.51];
  const chords = [
    [261.63, 329.63, 392],
    [196, 246.94, 293.66],
    [220, 261.63, 329.63],
    [174.61, 220, 261.63]
  ];
  if (musicStep % 4 === 0) {
    chords[Math.floor(musicStep / 4) % chords.length]
      .forEach(note => playTone(note, 0.72, 0.018, "square"));
  }
  if (musicStep % 4 !== 3) playTone(melody[musicStep % melody.length], 0.17, 0.055, "square");
  if (musicStep % 4 === 0) {
    const bass = [130.81, 98, 110, 87.31][Math.floor(musicStep / 4) % 4];
    playTone(bass, 0.32, 0.07, "triangle");
  }
  musicStep += 1;
}

function startMusic() {
  const context = getAudioContext();
  if (!context || !musicEnabled || musicTimer) return;
  musicGain = context.createGain();
  musicGain.gain.setValueAtTime(0.0001, context.currentTime);
  musicGain.gain.exponentialRampToValueAtTime(0.5, context.currentTime + 0.8);
  musicGain.connect(context.destination);
  playMusicStep();
  musicTimer = setInterval(playMusicStep, 210);
}

function setMusicEnabled(enabled) {
  musicEnabled = enabled;
  els.musicToggle.setAttribute("aria-pressed", String(enabled));
  els.musicToggle.setAttribute("aria-label", enabled ? "Turn music off" : "Turn music on");
  els.musicToggle.title = enabled ? "Turn music off" : "Turn music on";
  if (enabled) {
    startMusic();
  } else {
    clearInterval(musicTimer);
    musicTimer = undefined;
    if (musicGain && audioContext) {
      musicGain.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.04);
      musicGain = undefined;
    }
  }
}

document.addEventListener("pointerdown", () => {
  if (musicEnabled) startMusic();
}, { once: true });

function playCrunchSound() {
  const context = getAudioContext();
  if (!context) return;
  startMusic();

  const duration = 0.14;
  const frameCount = Math.floor(context.sampleRate * duration);
  const buffer = context.createBuffer(1, frameCount, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    const fade = 1 - i / frameCount;
    samples[i] = (Math.random() * 2 - 1) * fade * fade;
  }

  const now = context.currentTime;
  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();
  noise.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1500, now);
  filter.Q.setValueAtTime(0.7, now);
  volume.gain.setValueAtTime(0.22, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + duration);
  noise.connect(filter);
  filter.connect(volume);
  volume.connect(context.destination);
  noise.start(now);
  noise.stop(now + duration);

  playTone(190 + Math.random() * 70, 0.07, 0.11, "triangle");
}

function formatNumber(value) {
  if (value < 1000) return Math.floor(value).toLocaleString();
  if (value < 1e6) return `${(value / 1e3).toFixed(value < 10e3 ? 1 : 0)}K`;
  if (value < 1e9) return `${(value / 1e6).toFixed(1)}M`;
  return `${(value / 1e9).toFixed(1)}B`;
}

function costFor(upgrade) {
  return Math.floor(upgrade.baseCost * Math.pow(1.15, upgrade.owned));
}

function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem("cookieLabSave"));
    if (!saved) return;
    state.cookies = Number(saved.cookies) || 0;
    state.totalCookies = Number(saved.totalCookies) || state.cookies;
    upgrades.forEach(upgrade => {
      upgrade.owned = Number(saved.upgrades?.[upgrade.id]) || 0;
    });
  } catch (_) {
    localStorage.removeItem("cookieLabSave");
  }
  recalculate();
}

function saveGame() {
  const owned = {};
  upgrades.forEach(upgrade => { owned[upgrade.id] = upgrade.owned; });
  localStorage.setItem("cookieLabSave", JSON.stringify({
    cookies: state.cookies,
    totalCookies: state.totalCookies,
    upgrades: owned
  }));
}

function recalculate() {
  state.clickPower = 1;
  state.cps = 0;
  upgrades.forEach(upgrade => {
    state.clickPower += (upgrade.click || 0) * upgrade.owned;
    state.cps += (upgrade.cps || 0) * upgrade.owned;
  });
}

function levelFor() {
  if (state.totalCookies >= 100000) return 5;
  if (state.totalCookies >= 10000) return 4;
  if (state.totalCookies >= 1000) return 3;
  if (state.totalCookies >= 100) return 2;
  return 1;
}

function render() {
  els.count.textContent = formatNumber(state.cookies);
  els.cps.textContent = formatNumber(state.cps);
  els.clickPower.textContent = formatNumber(state.clickPower);
  els.levelBadge.textContent = `LV ${levelFor()}`;

  document.querySelectorAll(".upgrade-card").forEach(card => {
    const upgrade = upgrades.find(item => item.id === card.dataset.id);
    const cost = costFor(upgrade);
    card.disabled = state.cookies < cost;
    card.querySelector(".upgrade-cost").textContent = formatNumber(cost);
    card.querySelector(".owned").textContent = `OWNED ${upgrade.owned}`;
  });
}

function buildShop() {
  els.upgradeList.innerHTML = "";
  upgrades.forEach(upgrade => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "upgrade-card";
    card.dataset.id = upgrade.id;
    card.innerHTML = `
      <span class="upgrade-icon">${upgrade.icon}</span>
      <span class="upgrade-info">
        <span class="upgrade-name">${upgrade.name}</span>
        <span class="upgrade-description">${upgrade.description}</span>
        <span class="owned">OWNED ${upgrade.owned}</span>
      </span>
      <span class="upgrade-cost">${formatNumber(costFor(upgrade))}</span>
    `;
    card.addEventListener("click", () => buyUpgrade(upgrade));
    els.upgradeList.appendChild(card);
  });
  render();
}

function buyUpgrade(upgrade) {
  const cost = costFor(upgrade);
  if (state.cookies < cost) return;
  state.cookies -= cost;
  upgrade.owned += 1;
  recalculate();
  saveGame();
  render();
  showToast(`${upgrade.name} purchased`);
}

function showFloat(event) {
  const panel = document.querySelector(".cookie-panel");
  const rect = panel.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const float = document.createElement("span");
  float.className = "float-score";
  float.textContent = `+${formatNumber(state.clickPower)}`;
  float.style.left = `${x}px`;
  float.style.top = `${y}px`;
  panel.appendChild(float);
  float.addEventListener("animationend", () => float.remove());
}

let toastTimer;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("visible"), 1400);
}

els.cookieButton.addEventListener("click", event => {
  playCrunchSound();
  state.cookies += state.clickPower;
  state.totalCookies += state.clickPower;
  els.cookieButton.classList.add("pressed");
  setTimeout(() => els.cookieButton.classList.remove("pressed"), 70);
  showFloat(event);
  saveGame();
  render();
});

els.musicToggle.addEventListener("click", () => setMusicEnabled(!musicEnabled));

els.resetButton.addEventListener("click", () => {
  if (!confirm("Reset all cookies and upgrades?")) return;
  state.cookies = 0;
  state.totalCookies = 0;
  state.clickPower = 1;
  state.cps = 0;
  upgrades.forEach(upgrade => { upgrade.owned = 0; });
  localStorage.removeItem("cookieLabSave");
  buildShop();
  showToast("Progress reset");
});

localStorage.removeItem("cookieLabSave");
buildShop();

let lastTick = performance.now();
setInterval(() => {
  const now = performance.now();
  const elapsed = Math.min((now - lastTick) / 1000, 1);
  lastTick = now;
  if (state.cps > 0) {
    const gain = state.cps * elapsed;
    state.cookies += gain;
    state.totalCookies += gain;
  }
  render();
}, 100);

setInterval(saveGame, 3000);
