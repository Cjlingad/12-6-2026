// ===== Sound =====
let audioOn = false;
let audioCtx = null;

const soundBtn = document.getElementById("soundBtn");

function chime() {
  if (!audioOn) return;
  try {
    audioCtx =
      audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = now + i * 0.11;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.07, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  } catch (e) {
    // ignore audio errors
  }
}

soundBtn.addEventListener("click", () => {
  audioOn = !audioOn;
  soundBtn.textContent = "Sound: " + (audioOn ? "on" : "off");
  soundBtn.setAttribute("aria-pressed", String(audioOn));
  if (audioOn) chime();
});

// ===== Envelope =====
const envelope = document.getElementById("envelope");
const openBtn = document.getElementById("openBtn");
const tapHint = document.getElementById("tapHint");
const photoSection = document.getElementById("photo");

function goToPhoto() {
  photoSection.scrollIntoView({ behavior: "smooth" });
}

function openLetter() {
  if (envelope.classList.contains("open")) {
    goToPhoto();
    return;
  }

  envelope.classList.add("open");
  chime();
  tapHint.textContent = "A LITTLE SURPRISE, JUST FOR YOU";
  openBtn.textContent = "Scroll to our story";
  setTimeout(goToPhoto, 850);
}

envelope.addEventListener("click", openLetter);
openBtn.addEventListener("click", openLetter);

// ===== Read it again =====
document.getElementById("againBtn").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  chime();
});

// ===== Scroll reveal =====
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ===== Reading progress bar =====
const progress = document.getElementById("progress");

function updateProgress() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
  progress.style.width = pct + "%";
}

window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

// ===== Days together counter =====
(function () {
  const start = new Date(2024, 11, 6); // December 6, 2024
  const days = Math.floor((Date.now() - start) / 86400000);
  const el = document.getElementById("daysTogether");
  if (days > 0) {
    el.textContent = days.toLocaleString() + " DAYS OF CHOOSING EACH OTHER";
  }
})();