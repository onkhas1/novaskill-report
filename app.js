(() => {
  const PERIODS = {
    june: {
      badge: "Июнь 2026",
      note: "Стартовый уровень начала лета",
      warm: 92,
      hot: 9,
      warmDelta: "База для сравнения (100%)",
      hotDelta: "База для сравнения (100%)",
      ratio: "10,2",
      share: "Доля горячих 9,8%",
    },
    july: {
      badge: "Июль 2026",
      note: "Рост потока на треть за месяц",
      warm: 127,
      hot: 14,
      warmDelta: "+38% к июню",
      hotDelta: "+56% к июню",
      ratio: "9,1",
      share: "Доля горячих 11,0%",
    },
    august: {
      badge: "Август 2026",
      note: "Максимум регулярного потока",
      warm: 176,
      hot: 18,
      warmDelta: "+91% к июню",
      hotDelta: "+100% к июню",
      ratio: "9,8",
      share: "Доля горячих 10,2%",
    },
  };

  const FUNNELS = {
    warm: {
      badge: "Тёплые контакты",
      note: "Из 100 тёплых контактов 64 доходят до диалога, но только 7 полностью оплачивают курс за 14 дней.",
      steps: [100, 64, 18, 7],
      finalRate: "7%",
    },
    hot: {
      badge: "Горячие заявки",
      note: "Каждая вторая заявка доходит до оформления заказа, а 43 из 100 полностью оплачивают курс за 14 дней — в 6,1 раза выше тёплых.",
      steps: [100, 82, 61, 43],
      finalRate: "43%",
    },
  };

  // Интерактив 1: Переключатель периода
  const periodButtons = document.querySelectorAll("[data-period]");
  const chartGroups = document.querySelectorAll("[data-chart-period]");

  function setPeriod(key) {
    const data = PERIODS[key];
    if (!data) return;

    document.getElementById("period-badge").textContent = data.badge;
    document.getElementById("period-note").textContent = data.note;
    document.getElementById("kpi-warm").textContent = String(data.warm);
    document.getElementById("kpi-hot").textContent = String(data.hot);
    document.getElementById("kpi-warm-delta").textContent = data.warmDelta;
    document.getElementById("kpi-hot-delta").textContent = data.hotDelta;
    document.getElementById("kpi-ratio").textContent = data.ratio;
    document.getElementById("kpi-share").textContent = data.share;

    periodButtons.forEach((btn) => {
      const active = btn.dataset.period === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    chartGroups.forEach((group) => {
      group.classList.toggle("is-selected", group.dataset.chartPeriod === key);
    });
  }

  periodButtons.forEach((btn) => {
    btn.addEventListener("click", () => setPeriod(btn.dataset.period));
  });

  // Интерактив 2: Переключатель воронки
  const funnelButtons = document.querySelectorAll("[data-funnel]");

  function setFunnel(key) {
    const data = FUNNELS[key];
    if (!data) return;

    document.getElementById("funnel-badge").textContent = data.badge;
    document.getElementById("funnel-note").textContent = data.note;
    document.getElementById("funnel-final-rate").textContent = data.finalRate;

    data.steps.forEach((val, idx) => {
      const stepNum = idx + 1;
      document.getElementById(`step-${stepNum}-count`).textContent = String(val);
      document.getElementById(`step-${stepNum}-bar`).style.width = `${val}%`;
    });

    funnelButtons.forEach((btn) => {
      const active = btn.dataset.funnel === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  funnelButtons.forEach((btn) => {
    btn.addEventListener("click", () => setFunnel(btn.dataset.funnel));
  });

  // Интерактив 3: Симулятор собственного штата
  const REQUIRED_HOURS = 48;
  const NORM_HOURS = 7;
  const slider = document.getElementById("shift-slider");
  const minusBtn = document.getElementById("shift-minus");
  const plusBtn = document.getElementById("shift-plus");
  const presetButtons = document.querySelectorAll("[data-preset]");

  function updateSimulator(rawCount) {
    const count = Math.min(12, Math.max(4, Number(rawCount)));
    slider.value = String(count);

    const hoursPerPerson = REQUIRED_HOURS / count;
    const utilization = Math.round((REQUIRED_HOURS / (count * NORM_HOURS)) * 100);
    const balanceHours = count * NORM_HOURS - REQUIRED_HOURS;

    document.getElementById("sim-count").textContent = `${count} чел.`;
    document.getElementById("sim-hours").textContent = `${hoursPerPerson.toFixed(1).replace(".", ",")} ч/день`;
    document.getElementById("sim-util").textContent = `${utilization}%`;
    document.getElementById("sim-balance").textContent = balanceHours > 0 ? `+${balanceHours} ч` : `${balanceHours} ч`;

    const badge = document.getElementById("sim-status-badge");
    const verdict = document.getElementById("sim-verdict");

    if (count <= 6) {
      badge.dataset.status = "deficit";
      badge.textContent = "Дефицит";
      verdict.textContent = `При ${count} менеджерах в смене команде не хватает ${Math.abs(balanceHours)} ч полезной работы в день. Заявки снова уйдут в очередь, а вечерние обращения потеряют скорость.`;
    } else if (count <= 8) {
      badge.dataset.status = "balance";
      badge.textContent = "Баланс";
      verdict.textContent = `${count} человек в смене закрывают 48 часов полезной работы с запасом +${balanceHours} ч. При 7 менеджерах сбой одного сотрудника сразу переводит смену в дефицит.`;
    } else {
      badge.dataset.status = "reserve";
      badge.textContent = "Резерв";
      verdict.textContent = `${count} человек в смене дают запас +${balanceHours} ч в день: команда держит SLA до 15 минут даже при отпусках, болезнях и наплыве заявок в 18:30–22:30.`;
    }

    presetButtons.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.preset) === count);
    });
  }

  slider.addEventListener("input", (e) => updateSimulator(e.target.value));
  minusBtn.addEventListener("click", () => updateSimulator(Number(slider.value) - 1));
  plusBtn.addEventListener("click", () => updateSimulator(Number(slider.value) + 1));
  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => updateSimulator(btn.dataset.preset));
  });

  // Интерактив 4: Модальное окно рекомендации
  const modal = document.getElementById("rec-modal");
  const openButtons = document.querySelectorAll("[data-open-recommendation]");
  const closeBtn = document.getElementById("close-rec-modal");
  const confirmBtn = document.getElementById("confirm-rec-modal");
  let lastTrigger = null;

  function openModal(trigger) {
    lastTrigger = trigger || null;
    modal.hidden = false;
    closeBtn.focus();
  }

  function closeModal() {
    modal.hidden = true;
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn));
  });

  closeBtn.addEventListener("click", closeModal);
  confirmBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });

  // Инициализация стартового состояния
  setPeriod("august");
  setFunnel("hot");
  updateSimulator(7);
})();
