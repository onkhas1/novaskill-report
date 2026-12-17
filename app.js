(() => {
  const PERIODS = {
    june: {
      warm: 92,
      hot: 9,
      warmDelta: "База для сравнения (июнь)",
      hotDelta: "База для сравнения (июнь)",
      ratioLine: "В среднем 1 горячая заявка на 10,2 тёплых контактов (доля горячих — 9,8%).",
    },
    july: {
      warm: 127,
      hot: 14,
      warmDelta: "+38% к июню",
      hotDelta: "+56% к июню",
      ratioLine: "В среднем 1 горячая заявка на 9,1 тёплых контактов (доля горячих — 11,0%).",
    },
    august: {
      warm: 176,
      hot: 18,
      warmDelta: "+91% к июню",
      hotDelta: "+100% к июню",
      ratioLine: "В среднем 1 горячая заявка на 9,8 тёплых контактов (доля горячих — 10,2%).",
    },
  };

  const FUNNELS = {
    warm: {
      tag: "Тёплые контакты",
      rate: "7%",
      comp: "в 6,1 раза ниже горячих (43%)",
      note: "Из 100 тёплых контактов 64 начинают диалог, но до полной оплаты за 14 дней доходят только 7.",
      steps: [100, 64, 18, 7],
    },
    hot: {
      tag: "Горячие заявки",
      rate: "43%",
      comp: "в 6,1 раза выше тёплых (7%)",
      note: "Из 100 горячих заявок до полной оплаты за 14 дней доходят 43. Потеря скорости первого ответа здесь напрямую режет выручку.",
      steps: [100, 82, 61, 43],
    },
  };

  // Отрисовка 24-часовой гистограммы (18:30–22:30 = 64% потока)
  const histogramEl = document.getElementById("hourly-histogram");
  if (histogramEl) {
    const hourlyWeights = [
      8, 6, 5, 5, 6, 8,
      12, 18, 24, 30, 34, 36,
      38, 36, 35, 34, 36, 44,
      86, 100, 96, 88, 56, 18
    ];
    hourlyWeights.forEach((w, hour) => {
      const bar = document.createElement("div");
      bar.className = "h-bar" + (hour >= 18 && hour <= 22 ? " is-prime" : "");
      bar.style.height = `${w}%`;
      bar.title = `${String(hour).padStart(2, "0")}:00`;
      histogramEl.appendChild(bar);
    });
  }

  // Интерактив 1: Переключатель периода (кнопки и клик по столбцам графика)
  const periodButtons = document.querySelectorAll("[data-period]");
  const chartGroups = document.querySelectorAll("[data-chart-period]");

  function setPeriod(key) {
    const data = PERIODS[key];
    if (!data) return;

    document.getElementById("kpi-warm").textContent = String(data.warm);
    document.getElementById("kpi-hot").textContent = String(data.hot);
    document.getElementById("kpi-warm-delta").textContent = data.warmDelta;
    document.getElementById("kpi-hot-delta").textContent = data.hotDelta;
    document.getElementById("kpi-ratio-line").textContent = data.ratioLine;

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

  chartGroups.forEach((group) => {
    group.addEventListener("click", () => setPeriod(group.dataset.chartPeriod));
    group.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setPeriod(group.dataset.chartPeriod);
      }
    });
  });

  // Интерактив 2: Переключатель воронки
  const funnelButtons = document.querySelectorAll("[data-funnel]");

  function setFunnel(key) {
    const data = FUNNELS[key];
    if (!data) return;

    document.getElementById("funnel-tag").textContent = data.tag;
    document.getElementById("funnel-final-rate").textContent = data.rate;
    document.getElementById("funnel-comp").textContent = data.comp;
    document.getElementById("funnel-note").textContent = data.note;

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

  // Интерактив 3: Симулятор собственного штата + шкала загрузки
  const REQUIRED_HOURS = 48;
  const NORM_HOURS = 7;
  const slider = document.getElementById("shift-slider");
  const minusBtn = document.getElementById("shift-minus");
  const plusBtn = document.getElementById("shift-plus");
  const presetButtons = document.querySelectorAll("[data-preset]");

  function pluralManagers(n) {
    if (n === 1) return "менеджер";
    if (n >= 2 && n <= 4) return "менеджера";
    return "менеджеров";
  }

  function updateSimulator(rawCount) {
    const count = Math.min(12, Math.max(4, Number(rawCount)));
    slider.value = String(count);

    const hoursPerPerson = REQUIRED_HOURS / count;
    const utilization = Math.round((REQUIRED_HOURS / (count * NORM_HOURS)) * 100);
    const balanceHours = count * NORM_HOURS - REQUIRED_HOURS;
    const meterPercent = Math.min(100, Math.round((utilization / 150) * 100));

    document.getElementById("sim-count-title").textContent = `${count} ${pluralManagers(count)} в смене`;
    document.getElementById("sim-hours").textContent = `${hoursPerPerson.toFixed(1).replace(".", ",")} ч/день`;
    document.getElementById("sim-util").textContent = `${utilization}%`;
    document.getElementById("sim-util-label").textContent = `${utilization}%`;
    document.getElementById("sim-balance").textContent = balanceHours > 0 ? `+${balanceHours} ч` : `${balanceHours} ч`;

    const badge = document.getElementById("sim-status-badge");
    const meterFill = document.getElementById("sim-meter-fill");
    const verdict = document.getElementById("sim-verdict");

    meterFill.style.width = `${meterPercent}%`;

    let statusKey = "balance";
    if (count <= 6) {
      statusKey = "deficit";
      badge.textContent = "Дефицит";
      verdict.textContent = `При ${count} менеджерах не хватает ${Math.abs(balanceHours)} ч полезной работы в день. Заявки снова уйдут в очередь, а вечерний поток потеряет скорость.`;
    } else if (count <= 8) {
      statusKey = "balance";
      badge.textContent = "Баланс";
      verdict.textContent = `${count} человек в смене закрывают 48 часов работы с запасом +${balanceHours} ч. При 7 менеджерах сбой одного сотрудника сразу переводит смену в дефицит.`;
    } else {
      statusKey = "reserve";
      badge.textContent = "Резерв";
      verdict.textContent = `${count} человек в смене дают запас +${balanceHours} ч в день: команда держит SLA до 15 минут при отпусках, болезнях и вечернем наплыве 18:30–22:30.`;
    }

    badge.dataset.status = statusKey;
    meterFill.dataset.status = statusKey;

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

  // Интерактив 4: Раскрывающийся блок рекомендации
  const recPanel = document.getElementById("rec-panel");
  const openHeroBtn = document.getElementById("open-rec-hero");
  const toggleBottomBtn = document.getElementById("open-rec-bottom");
  const closePanelBtn = document.getElementById("close-rec-panel");

  function setRecommendationOpen(open, scrollToPanel) {
    recPanel.hidden = !open;
    openHeroBtn.setAttribute("aria-expanded", String(open));
    toggleBottomBtn.setAttribute("aria-expanded", String(open));
    toggleBottomBtn.textContent = open ? "Скрыть рекомендацию" : "Показать рекомендацию";

    if (open && scrollToPanel) {
      recPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  openHeroBtn.addEventListener("click", () => {
    setRecommendationOpen(true, true);
  });

  toggleBottomBtn.addEventListener("click", () => {
    const willOpen = recPanel.hidden;
    setRecommendationOpen(willOpen, willOpen);
  });

  closePanelBtn.addEventListener("click", () => {
    setRecommendationOpen(false, false);
  });

  // Стартовое состояние
  setPeriod("august");
  setFunnel("hot");
  updateSimulator(7);
})();
