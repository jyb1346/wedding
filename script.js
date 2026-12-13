(function () {
  "use strict";

  // =========================================================
  // [예식 설정] 날짜, 시간, 장소 정보를 이곳에서 손쉽게 변경하세요.
  // =========================================================
  const WEDDING_CONFIG = {
    groomName: "장영배",
    brideName: "문나라",
    dateTime: "2027-04-24T17:00:00",
    venueName: "하남 누아주가든",
    venueAddress: "경기도 하남시 미사동로40번길 229"
  };

  // =========================================================
  // [맞춤 감사 편지 설정]
  // 링크 뒤에 ?to=가족 또는 ?to=친구 처럼 붙여서 보내면 해당 편지가 보입니다.
  // 여기에 없는 이름을 ?to=홍길동 처럼 넣어도 "소중한 홍길동님께"로 자동 맞춤 표시됩니다!
  // =========================================================
  const PERSONAL_MESSAGES = {
    "가족": {
      to: "사랑하는 가족분들께",
      body: "언제나 변함없는 사랑으로 저희를 지켜봐 주셔서\n진심으로 고맙습니다.\n\n가족분들의 따뜻한 보살핌이 있었기에\n두 사람이 오늘의 자리에 설 수 있었습니다.\n봄날의 정원에서 정성껏 모시며 인사 올리겠습니다."
    },
    "친구": {
      to: "반가운 친구에게",
      body: "기쁠 때나 힘들 때나 한결같이 곁을 지켜주어\n진심으로 고마운 마음을 전합니다.\n\n서둘러 지나가는 예식보다 직접 고맙다고\n인사하고 싶어서 마련한 자리이니,\n편안한 마음으로 와서 오래 이야기 나누다 가기를 바랍니다."
    },
    "선생님": {
      to: "함께 걸어온 선생님께",
      body: "바쁜 일상 속에서도 늘 든든한 힘이 되어주셔서\n진심으로 고맙습니다.\n\n두 사람이 새롭게 출발하는 뜻깊은 날,\n선생님을 모시고 기쁨을 나누고 싶습니다.\n봄날의 정원에서 편안한 저녁 시간 보내시기를 바랍니다."
    }
  };

  // =========================================================
  // 1. 유틸리티: 토스트 알림 & 클립보드 복사
  // =========================================================
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  async function copyToClipboard(text, label) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        fallbackCopy(text);
      }
      showToast(`${label}가 복사되었습니다.`);
    } catch (err) {
      fallbackCopy(text);
      showToast(`${label}가 복사되었습니다.`);
    }
  }

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  // =========================================================
  // 2. HTML5 Canvas: 금빛 보케 & 입체 봄꽃잎·금가루 물리 엔진
  // =========================================================
  function createFxEngine() {
    const canvas = document.getElementById("fxCanvas");
    if (!canvas) {
      return { startBokeh() {}, stopBokeh() {}, burst() {} };
    }
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let rafId = null;
    let bokehActive = false;
    let bokehDots = [];
    let petals = [];
    let sparkles = [];
    let ripples = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    function spawnBokeh() {
      bokehDots = [];
      for (let i = 0; i < 26; i++) {
        bokehDots.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 3 + Math.random() * 14,
          vy: -0.18 - Math.random() * 0.35,
          vx: (Math.random() - 0.5) * 0.2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.012 + Math.random() * 0.02,
          alpha: 0.1 + Math.random() * 0.24
        });
      }
    }

    function burst(originX, originY, petalCount = 46, sparkleCount = 34) {
      const ox = originX !== undefined ? originX : width * 0.5;
      const oy = originY !== undefined ? originY : height * 0.5;
      const petalColors = ["#F4E8DC", "#E9CBB8", "#DFB79E", "#FAF5EE", "#D7BA9B"];

      for (let i = 0; i < petalCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 5.2;
        petals.push({
          x: ox + (Math.random() - 0.5) * 32,
          y: oy + (Math.random() - 0.5) * 32,
          vx: Math.cos(angle) * speed * 0.9,
          vy: Math.sin(angle) * speed * 0.7 - 2.4,
          size: 7 + Math.random() * 8,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.09,
          flip: Math.random() * Math.PI,
          flipSpeed: 0.04 + Math.random() * 0.07,
          swayPhase: Math.random() * Math.PI * 2,
          color: petalColors[i % petalColors.length],
          alpha: 0.95,
          life: 1
        });
      }

      for (let i = 0; i < sparkleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.random() * 6.5;
        sparkles.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          r: 1.3 + Math.random() * 2.4,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.014
        });
      }

      ensureLoop();
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.max(0.28, Math.abs(Math.cos(p.flip))));
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.65);
      ctx.bezierCurveTo(
        p.size * 0.65,
        -p.size * 0.35,
        p.size * 0.55,
        p.size * 0.55,
        0,
        p.size * 0.7
      );
      ctx.bezierCurveTo(
        -p.size * 0.55,
        p.size * 0.55,
        -p.size * 0.65,
        -p.size * 0.35,
        0,
        -p.size * 0.65
      );
      ctx.fill();
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);

      if (bokehActive) {
        bokehDots.forEach((b) => {
          b.y += b.vy;
          b.x += b.vx;
          b.phase += b.speed;
          if (b.y < -b.r * 2) {
            b.y = height + b.r * 2;
            b.x = Math.random() * width;
          }
          const a = b.alpha * (0.55 + 0.45 * Math.sin(b.phase));
          const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
          grad.addColorStop(0, `rgba(226, 198, 152, ${a})`);
          grad.addColorStop(1, "rgba(226, 198, 152, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy = s.vy * 0.96 + 0.04;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = "#E5C694";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.swayPhase += 0.04;
        p.vx = p.vx * 0.985 + Math.sin(p.swayPhase) * 0.06;
        p.vy = Math.min(p.vy + 0.055, 2.3);
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        p.flip += p.flipSpeed;
        if (p.y > height * 0.78) {
          p.alpha -= 0.018;
        }
        if (p.y > height + 30 || p.alpha <= 0) {
          petals.splice(i, 1);
          continue;
        }
        drawPetal(p);
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += rp.speed;
        rp.alpha -= rp.decay;
        if (rp.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = rp.alpha;
        ctx.strokeStyle = "#C2A27A";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (bokehActive || petals.length > 0 || sparkles.length > 0 || ripples.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function ensureLoop() {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function spawnScrollPetal() {
      const petalColors = ["#F4E8DC", "#E9CBB8", "#DFB79E", "#D7BA9B"];
      const x = Math.random() < 0.5
        ? width * (0.06 + Math.random() * 0.22)
        : width * (0.72 + Math.random() * 0.22);

      petals.push({
        x,
        y: -12,
        vx: (Math.random() - 0.5) * 0.8,
        vy: 0.9 + Math.random() * 1.1,
        size: 5.5 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.06,
        flip: Math.random() * Math.PI,
        flipSpeed: 0.03 + Math.random() * 0.05,
        swayPhase: Math.random() * Math.PI * 2,
        color: petalColors[Math.floor(Math.random() * petalColors.length)],
        alpha: 0.68,
        life: 1
      });

      sparkles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: Math.random() * height * 0.45,
        vx: (Math.random() - 0.5) * 0.5,
        vy: 0.4 + Math.random() * 0.6,
        r: 1.2 + Math.random() * 1.4,
        alpha: 0.7,
        decay: 0.014
      });

      ensureLoop();
    }

    function tapEffect(x, y) {
      const petalColors = ["#F4E8DC", "#E9CBB8", "#DFB79E", "#D7BA9B"];
      for (let i = 0; i < 3; i++) {
        const angle = (Math.PI * 2 * i) / 3 + Math.random() * 0.9;
        const speed = 1.1 + Math.random() * 1.6;
        petals.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.1,
          size: 5 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.1,
          flip: Math.random() * Math.PI,
          flipSpeed: 0.05 + Math.random() * 0.06,
          swayPhase: Math.random() * Math.PI * 2,
          color: petalColors[Math.floor(Math.random() * petalColors.length)],
          alpha: 0.85,
          life: 1
        });
      }

      for (let i = 0; i < 7; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 2.6;
        sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          r: 1.1 + Math.random() * 1.6,
          alpha: 0.9,
          decay: 0.024 + Math.random() * 0.015
        });
      }

      ensureLoop();
    }

    return {
      startBokeh() {
        bokehActive = true;
        spawnBokeh();
        ensureLoop();
      },
      stopBokeh() {
        bokehActive = false;
      },
      burst,
      spawnScrollPetal,
      tapEffect
    };
  }

  // =========================================================
  // 3. 구상안 A: 실크 리본 + 3D 양문형 입장 게이트 & 맞춤 감사 편지
  // =========================================================
  function initGateAndPersonalLetter(fx) {
    const params = new URLSearchParams(window.location.search);
    const toParam = (params.get("to") || "").trim();
    const skipGate = params.get("skip") === "1";

    const gateOverlay = document.getElementById("gateOverlay");
    const openGateBtn = document.getElementById("openGateBtn");
    const skipGateBtn = document.getElementById("skipGateBtn");
    const envelopeToEl = document.getElementById("envelopeTo");
    const ticketGuestEl = document.getElementById("ticketGuestName");
    const letterToEl = document.getElementById("letterTo");
    const letterBodyEl = document.getElementById("letterBody");

    if (toParam) {
      const custom = PERSONAL_MESSAGES[toParam];
      const hasHonorific = /(님|선생님|부모님|어머님|아버님|가족|여러분|일동)$/.test(toParam);
      const politeName = hasHonorific ? toParam : `${toParam} 님`;
      const greetingTitle = custom ? custom.to : `${politeName}께`;

      if (envelopeToEl) envelopeToEl.textContent = greetingTitle;
      if (ticketGuestEl) ticketGuestEl.textContent = politeName;
      if (letterToEl) letterToEl.textContent = greetingTitle;

      if (custom && letterBodyEl) {
        letterBodyEl.innerHTML = custom.body.replace(/\n/g, "<br />");
      } else if (letterBodyEl) {
        letterBodyEl.innerHTML =
          `${politeName}, 바쁜 일상 속에서도 늘 따뜻한 마음으로<br />` +
          `저희를 응원하고 아껴주셔서 진심으로 고맙습니다.<br /><br />` +
          `보내주신 격려 덕분에 두 사람이<br />` +
          `오늘의 자리에 설 수 있었습니다.<br />` +
          `봄날의 작은 정원에서 직접 인사를 올리고 싶습니다.`;
      }
    }

    if (!gateOverlay) return;

    if (skipGate) {
      gateOverlay.classList.add("is-opened");
      initScrollReveal();
      return;
    }

    document.body.style.overflow = "hidden";
    fx.startBokeh();

    let isAnimating = false;
    const gateTimers = [];

    function finishGateImmediately() {
      gateTimers.forEach((t) => clearTimeout(t));
      const wrapper = document.querySelector(".invitation-wrapper");
      if (wrapper) wrapper.classList.add("is-entering");
      gateOverlay.classList.add("is-opened");
      fx.stopBokeh();
      document.body.style.overflow = "";
      initScrollReveal();
    }

    function openGate(ev) {
      if (isAnimating) return;
      isAnimating = true;

      const rect = openGateBtn ? openGateBtn.getBoundingClientRect() : null;
      const ox = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const oy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.52;

      // 1단계 (0ms): 왁스 실링 광선 파동 + 실크 리본 해제 + 꽃잎/금가루 폭발
      gateOverlay.classList.add("is-untying");
      fx.burst(ox, oy, 48, 38);

      // 2단계 (340ms): 3D 양문형 대문 활짝 오픈 + 뒤쪽 햇살 플레어 & 필기체 서명 실시간 드로잉
      gateTimers.push(
        setTimeout(() => {
          gateOverlay.classList.add("is-doors-opening");
        }, 340)
      );

      // 3단계 (1150ms & 2300ms): 부드러운 추가 꽃잎 흩날림
      gateTimers.push(
        setTimeout(() => {
          fx.burst(window.innerWidth * 0.5, window.innerHeight * 0.25, 22, 16);
        }, 1150)
      );

      gateTimers.push(
        setTimeout(() => {
          fx.burst(window.innerWidth * 0.5, window.innerHeight * 0.35, 16, 12);
        }, 2300)
      );

      // 4단계 (4150ms): Thank you 필기체 완성(약 2.1초) 후 2초간 여운을 두고 본문 입장
      gateTimers.push(
        setTimeout(() => {
          finishGateImmediately();
        }, 4150)
      );
    }

    if (skipGateBtn) {
      skipGateBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        finishGateImmediately();
      });
    }

    if (openGateBtn) {
      openGateBtn.addEventListener("click", openGate);
    }
    gateOverlay.addEventListener("click", (e) => {
      if (e.target.closest("#openGateBtn") || e.target.closest("#skipGateBtn")) return;
      openGate(e);
    });
  }

  // =========================================================
  // 4. 미니 달력 & 실시간 D-Day 카운트다운
  // =========================================================
  function renderCalendar(targetDate) {
    const year = targetDate.getFullYear();
    const month = targetDate.getMonth();
    const weddingDay = targetDate.getDate();

    const monthLabelEl = document.getElementById("calendarMonthLabel");
    const daysContainer = document.getElementById("calendarDays");
    if (!monthLabelEl || !daysContainer) return;

    monthLabelEl.textContent = `${year}. ${String(month + 1).padStart(2, "0")}`;

    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < firstDayOfWeek; i++) {
      const emptyCell = document.createElement("span");
      emptyCell.className = "calendar-day is-empty";
      emptyCell.setAttribute("aria-hidden", "true");
      fragment.appendChild(emptyCell);
    }

    for (let day = 1; day <= lastDate; day++) {
      const cell = document.createElement("span");
      const dayOfWeek = new Date(year, month, day).getDay();
      cell.className = "calendar-day";
      cell.setAttribute("role", "gridcell");

      if (dayOfWeek === 0) cell.classList.add("sun");
      if (dayOfWeek === 6) cell.classList.add("sat");
      if (day === weddingDay) {
        cell.classList.add("is-wedding");
        cell.setAttribute("aria-label", `${month + 1}월 ${day}일 예식일`);
      }

      cell.textContent = String(day);
      fragment.appendChild(cell);
    }

    daysContainer.innerHTML = "";
    daysContainer.appendChild(fragment);
  }

  function startCountdown(targetDate) {
    const summaryEl = document.getElementById("ddaySummary");
    const cdDays = document.getElementById("cdDays");
    const cdHours = document.getElementById("cdHours");
    const cdMinutes = document.getElementById("cdMinutes");
    const cdSeconds = document.getElementById("cdSeconds");

    function update() {
      const now = new Date();
      const diffMs = targetDate.getTime() - now.getTime();
      const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const targetMidnight = new Date(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        targetDate.getDate()
      );
      const dayDiff = Math.round((targetMidnight - todayMidnight) / (1000 * 60 * 60 * 24));

      if (summaryEl) {
        if (dayDiff > 0) {
          summaryEl.innerHTML = `${WEDDING_CONFIG.groomName} · ${WEDDING_CONFIG.brideName}의 예식까지 <strong>D-${dayDiff}</strong> 남았습니다.`;
        } else if (dayDiff === 0) {
          summaryEl.innerHTML = `오늘은 ${WEDDING_CONFIG.groomName} · ${WEDDING_CONFIG.brideName}의 예식 <strong>D-Day</strong> 입니다.`;
        } else {
          summaryEl.innerHTML = `${WEDDING_CONFIG.groomName} · ${WEDDING_CONFIG.brideName}의 예식으로부터 <strong>${Math.abs(dayDiff)}일</strong>이 지났습니다.`;
        }
      }

      const clampedMs = Math.max(0, diffMs);
      const totalSeconds = Math.floor(clampedMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      if (cdDays) cdDays.textContent = String(days).padStart(2, "0");
      if (cdHours) cdHours.textContent = String(hours).padStart(2, "0");
      if (cdMinutes) cdMinutes.textContent = String(minutes).padStart(2, "0");
      if (cdSeconds) cdSeconds.textContent = String(seconds).padStart(2, "0");
    }

    update();
    setInterval(update, 1000);
  }

  // =========================================================
  // 5. 필름 사진첩 갤러리 및 모달(라이트박스)
  // =========================================================
  const GALLERY_ITEMS = [
    { src: "images/photo1.jpg?v=5", caption: "억새 바람 부는 제주의 언덕", pos: "center 55%" },
    { src: "images/photo2.jpg?v=5", caption: "작은 촛불 앞에서 나눈 축하", pos: "center 45%" },
    { src: "images/photo3.jpg?v=5", caption: "고궁의 밤, 나란히 걸은 산책", pos: "center 48%" },
    { src: "images/photo4.jpg?v=6", caption: "에메랄드빛 바다 위에서", pos: "center 58%" },
    { src: "images/photo5.jpg?v=5", caption: "푸른 바닷속 함께 헤엄친 날", pos: "center 35%" }
  ];

  function initGallery() {
    const gridEl = document.getElementById("galleryGrid");
    const modalEl = document.getElementById("galleryModal");
    const modalBackdrop = document.getElementById("modalBackdrop");
    const modalCloseBtn = document.getElementById("modalCloseBtn");
    const modalPrevBtn = document.getElementById("modalPrevBtn");
    const modalNextBtn = document.getElementById("modalNextBtn");
    const modalImage = document.getElementById("modalImage");
    const modalCaption = document.getElementById("modalCaption");
    const modalCounter = document.getElementById("modalCounter");
    const modalImageWrap = document.getElementById("modalImageWrap");

    if (!gridEl || !modalEl) return;

    let currentIndex = 0;
    let touchStartX = 0;

    GALLERY_ITEMS.forEach((item, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "film-card";
      card.setAttribute("aria-label", `${item.caption} 크게 보기`);

      const photoBox = document.createElement("div");
      photoBox.className = "film-photo-box";

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption;
      img.loading = "lazy";
      if (item.pos) img.style.objectPosition = item.pos;

      const meta = document.createElement("div");
      meta.className = "film-meta";

      const cap = document.createElement("span");
      cap.className = "film-caption";
      cap.textContent = item.caption;

      const idx = document.createElement("span");
      idx.className = "film-index";
      idx.textContent = String(index + 1).padStart(2, "0");

      photoBox.appendChild(img);
      meta.appendChild(cap);
      meta.appendChild(idx);
      card.appendChild(photoBox);
      card.appendChild(meta);

      card.addEventListener("click", () => openModal(index));
      gridEl.appendChild(card);
    });

    function updateModalView() {
      const item = GALLERY_ITEMS[currentIndex];
      modalImage.src = item.src;
      modalImage.alt = item.caption;
      modalCaption.textContent = item.caption;
      modalCounter.textContent = `${currentIndex + 1} / ${GALLERY_ITEMS.length}`;
    }

    function openModal(index) {
      currentIndex = index;
      updateModalView();
      modalEl.hidden = false;
      document.body.style.overflow = "hidden";
      modalCloseBtn.focus();
    }

    function closeModal() {
      modalEl.hidden = true;
      document.body.style.overflow = "";
    }

    function showPrev() {
      currentIndex = (currentIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
      updateModalView();
    }

    function showNext() {
      currentIndex = (currentIndex + 1) % GALLERY_ITEMS.length;
      updateModalView();
    }

    modalCloseBtn.addEventListener("click", closeModal);
    modalBackdrop.addEventListener("click", closeModal);
    modalPrevBtn.addEventListener("click", showPrev);
    modalNextBtn.addEventListener("click", showNext);

    document.addEventListener("keydown", (e) => {
      if (modalEl.hidden) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    });

    modalImageWrap.addEventListener(
      "touchstart",
      (e) => { touchStartX = e.changedTouches[0].clientX; },
      { passive: true }
    );

    modalImageWrap.addEventListener(
      "touchend",
      (e) => {
        const diffX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diffX) > 40) {
          if (diffX > 0) showPrev();
          else showNext();
        }
      },
      { passive: true }
    );
  }

  // =========================================================
  // 6. 오시는 길 & 계좌번호 & 정원 꽃잎 버튼
  // =========================================================
  function initLocation() {
    const copyAddressBtn = document.getElementById("copyAddressBtn");
    const venueAddressEl = document.getElementById("venueAddress");
    const naverMapLink = document.getElementById("naverMapLink");
    const mapPreviewLink = document.getElementById("mapPreviewLink");
    const kakaoMapLink = document.getElementById("kakaoMapLink");
    const tmapLink = document.getElementById("tmapLink");

    const addressText = venueAddressEl
      ? venueAddressEl.textContent.trim()
      : WEDDING_CONFIG.venueAddress;
    const query = encodeURIComponent(`${WEDDING_CONFIG.venueName} ${addressText}`);
    const nameOnly = encodeURIComponent(WEDDING_CONFIG.venueName);
    const naverUrl = `https://map.naver.com/p/search/${query}`;

    if (naverMapLink) naverMapLink.href = naverUrl;
    if (mapPreviewLink) mapPreviewLink.href = naverUrl;
    if (kakaoMapLink) kakaoMapLink.href = `https://map.kakao.com/link/search/${query}`;
    if (tmapLink) tmapLink.href = `https://tmap.life/search?query=${nameOnly}`;

    if (copyAddressBtn) {
      copyAddressBtn.addEventListener("click", () => {
        copyToClipboard(addressText, "예식장 주소");
      });
    }
  }

  function initAccounts() {
    const triggers = document.querySelectorAll(".accordion-trigger");
    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const isExpanded = trigger.getAttribute("aria-expanded") === "true";
        const panelId = trigger.getAttribute("aria-controls");
        const panel = document.getElementById(panelId);
        trigger.setAttribute("aria-expanded", String(!isExpanded));
        if (panel) panel.hidden = isExpanded;
      });
    });

    const copyButtons = document.querySelectorAll(".btn-copy");
    copyButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const accountNumber = btn.getAttribute("data-copy");
        const label = btn.getAttribute("data-label") || "계좌번호";
        if (accountNumber) copyToClipboard(accountNumber, label);
      });
    });
  }

  function initPetalInteraction(fx) {
    const triggerBtn = document.getElementById("petalTriggerBtn");
    const replyEl = document.getElementById("petalReply");
    if (!triggerBtn) return;

    const replies = [
      "따뜻한 축복의 마음을 보내주셔서 고맙습니다.\n4월 24일 봄날의 정원에서 정중히 모시겠습니다 ✿",
      "발걸음 기다리며 정성껏 준비하겠습니다.\n그날 저녁, 따뜻한 식사와 함께 반갑게 뵙겠습니다.",
      "보내주신 응원과 마음, 오래도록 잊지 않겠습니다.\n— 장영배 · 문나라 올림"
    ];
    let count = 0;

    triggerBtn.addEventListener("click", () => {
      const rect = triggerBtn.getBoundingClientRect();
      fx.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 34, 20);

      if (replyEl) {
        replyEl.innerHTML = replies[count % replies.length].replace(/\n/g, "<br />");
        count += 1;
      }
    });
  }

  let scrollRevealInitialized = false;

  function initScrollReveal() {
    if (scrollRevealInitialized) return;
    scrollRevealInitialized = true;

    const revealElements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      revealElements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -14% 0px"
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  // =========================================================
  // 7. 스크롤 연동 효과 (독서 진행선 · 은은한 꽃잎 · 미세 패럴랙스)
  // =========================================================
  function initScrollEffects(fx) {
    const progressFill = document.getElementById("readingProgressFill");
    const heroPhoto = document.querySelector(".hero-photo-stage .editorial-svg, .hero-photo-stage .cover-photo");
    const ticketCard = document.querySelector(".garden-ticket");
    const gateOverlay = document.getElementById("gateOverlay");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lastPetalScrollY = window.scrollY;
    let ticking = false;

    function updateOnScroll() {
      ticking = false;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

      // 1. 최상단 금빛 독서 진행선
      if (progressFill) {
        progressFill.style.transform = `scaleX(${progress})`;
      }

      if (reducedMotion) return;

      // 2. 스크롤 일정 거리(180px)마다 은은한 꽃잎 & 금빛 입자
      const gateClosed = gateOverlay && !gateOverlay.classList.contains("is-opened");
      if (!gateClosed && Math.abs(scrollY - lastPetalScrollY) >= 180) {
        lastPetalScrollY = scrollY;
        fx.spawnScrollPetal();
      }

      // 3. 대표 사진 & 초대권 미세 패럴랙스
      if (heroPhoto && scrollY < 700) {
        const photoShift = Math.min(18, scrollY * 0.045);
        heroPhoto.style.transform = `translate3d(0, ${photoShift}px, 0) scale(1.04)`;
      }

      if (ticketCard) {
        const rect = ticketCard.getBoundingClientRect();
        const viewCenter = window.innerHeight * 0.5;
        const dist = (rect.top + rect.height * 0.5 - viewCenter) / window.innerHeight;
        const ticketShift = Math.max(-10, Math.min(10, dist * 16));
        ticketCard.style.transform = `translate3d(0, ${ticketShift}px, 0)`;
      }
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateOnScroll);
        }
      },
      { passive: true }
    );

    updateOnScroll();
  }

  function initTapEffect(fx) {
    const gateOverlay = document.getElementById("gateOverlay");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    document.addEventListener(
      "pointerdown",
      (e) => {
        const gateClosed = gateOverlay && !gateOverlay.classList.contains("is-opened");
        if (gateClosed) return;
        if (e.target.closest("#petalTriggerBtn")) return;
        fx.tapEffect(e.clientX, e.clientY);
      },
      { passive: true }
    );
  }

  // =========================================================
  // 초기화
  // =========================================================
  document.addEventListener("DOMContentLoaded", () => {
    const targetDate = new Date(WEDDING_CONFIG.dateTime);
    const fx = createFxEngine();
    initGateAndPersonalLetter(fx);
    initPetalInteraction(fx);
    initTapEffect(fx);
    renderCalendar(targetDate);
    startCountdown(targetDate);
    initGallery();
    initLocation();
    initAccounts();
    initScrollEffects(fx);
  });
})();
