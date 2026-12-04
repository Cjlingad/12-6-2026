// ===== Background music =====
const music = document.getElementById("bgMusic");
const TARGET_VOLUME = 0.5;
let musicStarted = false;

function fadeIn(audio, target, duration) {
  const steps = 30;
  const stepTime = duration / steps;
  let i = 0;
  audio.volume = 0;
  const timer = setInterval(() => {
    i++;
    audio.volume = Math.min(target, (target * i) / steps);
    if (i >= steps) clearInterval(timer);
  }, stepTime);
}

function startMusic() {
  if (musicStarted) return;
  music.volume = 0;
  const attempt = music.play();
  if (attempt !== undefined) {
    attempt
      .then(() => {
        musicStarted = true;
        fadeIn(music, TARGET_VOLUME, 2500);
        removeGestureListeners();
      })
      .catch(() => {
        // Na-block ng browser; susubukan ulit sa susunod na tap/click
      });
  }
}

// Browsers block autoplay hangga't walang tap/click/key ng user.
// Kaya sa kauna-unahang interaction (kahit saan sa page) magsisimula ang music.
const gestureEvents = ["pointerdown", "touchstart", "keydown", "click"];
function removeGestureListeners() {
  gestureEvents.forEach((evt) =>
    window.removeEventListener(evt, startMusic),
  );
}
gestureEvents.forEach((evt) =>
  window.addEventListener(evt, startMusic, { passive: true }),
);

// Subukan din agad pagka-load (gagana lang sa ilang browser)
window.addEventListener("load", startMusic);

// I-pause kapag nag-switch ng tab, i-resume pag balik
document.addEventListener("visibilitychange", () => {
  if (!musicStarted) return;
  if (document.hidden) {
    music.pause();
  } else {
    music.play().catch(() => {});
  }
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
  startMusic();

  if (envelope.classList.contains("open")) {
    goToPhoto();
    return;
  }

  envelope.classList.add("open");
  tapHint.textContent = "A LITTLE SURPRISE, JUST FOR YOU";
  openBtn.textContent = "Scroll to our story";
  setTimeout(goToPhoto, 850);
}

envelope.addEventListener("click", openLetter);
openBtn.addEventListener("click", openLetter);

// ===== Read it again =====
document.getElementById("againBtn").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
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

// ===== Intro cards =====
(function () {
  const intro = document.getElementById("intro");
  if (!intro) return;

  const cards = Array.from(intro.querySelectorAll(".intro-card"));
  const count = document.getElementById("introCount");
  const dotsWrap = document.getElementById("introDots");
  const goBtn = document.getElementById("introGo");

  let index = 0;
  let busy = false;

  document.body.classList.add("intro-active");
  window.scrollTo(0, 0);

  // Dots
  const dots = cards.map(() => {
    const dot = document.createElement("span");
    dotsWrap.appendChild(dot);
    return dot;
  });

  function render() {
    count.textContent =
      String(index + 1).padStart(2, "0") +
      " / " +
      String(cards.length).padStart(2, "0");
    dots.forEach((dot, i) => dot.classList.toggle("on", i === index));
  }

  function showCard(i) {
    cards[i].classList.remove("out");
    cards[i].classList.add("active");
    render();
    const btn = cards[i].querySelector(".intro-next");
    if (btn) btn.focus({ preventScroll: true });
  }

  function nextCard() {
    if (busy) return;
    busy = true;
    startMusic(); // gesture ng user, kaya papayagan ng browser

    const current = cards[index];
    current.classList.remove("active");
    current.classList.add("out");
    index++;

    setTimeout(() => {
      showCard(index);
      busy = false;
    }, 320);
  }

  function finishIntro() {
    if (busy) return;
    busy = true;
    startMusic();

    // 1) mawawala ang card
    intro.classList.add("leaving");

    // 2) bubukas ang kurtina at papasok ang hero
    setTimeout(() => {
      window.scrollTo(0, 0);
      intro.classList.add("open");
      document.body.classList.remove("intro-active");
    }, 450);

    // 3) tanggalin na ang overlay
    setTimeout(() => {
      intro.classList.add("done");
      envelope.focus({ preventScroll: true });
    }, 1700);
  }

  cards.forEach((card, i) => {
    const btn = card.querySelector(".intro-next");
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (i === cards.length - 1) finishIntro();
      else nextCard();
    });
  });

  render();
  showCard(0);
})();

//dagdag to
function createFloatingDecorations() {
  const container = document.getElementById("sideDecorations");
  if (!container) return;

  const images = [
    "assets/bow-floating.png",
    "assets/heart-floating.png",
    "assets/melody-floating.png",
    "assets/kitty-floating.png"
  ];

  const mobile = window.innerWidth <= 700;
  const pageHeight = document.documentElement.scrollHeight;
  const spacing = mobile ? 330 : 420;
  const total = Math.ceil(pageHeight / spacing);

  container.style.height = `${pageHeight}px`;
  container.innerHTML = "";

  for (let i = 0; i < total; i++) {
    const img = document.createElement("img");

    img.src = images[i % images.length];
    img.className = "side-decoration";
    img.alt = "";

    const isLeft = i % 2 === 0;
    const top = i * spacing + Math.random() * (spacing * 0.7);
    const sidePosition = mobile
      ? 2 + Math.random() * 2
      : 3 + Math.random() * 3;

    img.style.top = `${top}px`;

    if (isLeft) {
      img.style.left = `${sidePosition}%`;
    } else {
      img.style.right = `${sidePosition}%`;
    }

    img.style.animationDuration = `${4 + Math.random() * 3}s`;
    img.style.animationDelay = `${-Math.random() * 5}s`;

    container.appendChild(img);
  }
}

createFloatingDecorations();
window.addEventListener("load", createFloatingDecorations);
window.addEventListener("resize", createFloatingDecorations);
