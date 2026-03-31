const { calculateOpportunityCard } = window.OpportunityCardCalculator;

const form = document.querySelector("#opportunity-form");
const screens = [...document.querySelectorAll(".question-screen")];
const stepLabel = document.querySelector("#step-label");
const progressBar = document.querySelector("#progress-bar");
const resultCard = document.querySelector("#result-card");
const scoreValue = document.querySelector("#score-value");
const statusPill = document.querySelector("#status-pill");
const resultSummary = document.querySelector("#result-summary");
const breakdownList = document.querySelector("#breakdown-list");
const financeAmount = document.querySelector("#finance-amount");
const inputs = [...form.querySelectorAll('input[type="radio"]')];

let currentStep = 0;
let transitionLock = false;

function getFormState(formElement) {
  const data = new FormData(formElement);
  return Object.fromEntries(data.entries());
}

function formatPoints(points) {
  return points === 1 ? "1 puan" : `${points} puan`;
}

function setStatusClass(status) {
  statusPill.classList.remove("is-good", "is-warn", "is-bad");

  if (status === "pass" || status === "recognised") {
    statusPill.classList.add("is-good");
    return;
  }

  if (status === "below") {
    statusPill.classList.add("is-warn");
    return;
  }

  statusPill.classList.add("is-bad");
}

function renderBreakdown(items) {
  breakdownList.replaceChildren();

  items.forEach((item) => {
    const row = document.createElement("li");
    const label = document.createElement("span");
    const value = document.createElement("span");

    label.textContent = item.label;
    value.textContent = formatPoints(item.points);
    row.append(label, value);
    breakdownList.append(row);
  });
}

function isStepAnswered(screen) {
  const groupName = screen.dataset.group;
  return Boolean(form.querySelector(`input[name="${groupName}"]:checked`));
}

function updateWizard() {
  screens.forEach((screen, index) => {
    screen.classList.toggle("is-active", index === currentStep);

    const backButton = screen.querySelector('[data-action="back"]');

    if (backButton) {
      backButton.disabled = index === 0;
    }
  });

  stepLabel.textContent = `${currentStep + 1}. soru`;
  progressBar.style.width = `${((currentStep + 1) / screens.length) * 100}%`;
}

function renderResult() {
  const result = calculateOpportunityCard(getFormState(form));

  financeAmount.textContent = `${result.financeReferenceEur.toLocaleString("tr-TR")} EUR`;
  scoreValue.textContent = String(result.totalPoints);
  statusPill.textContent = result.statusLabel;
  resultSummary.textContent = result.summary;
  setStatusClass(result.status);
  renderBreakdown(result.breakdown);
}

function goToStep(nextStep) {
  currentStep = Math.max(0, Math.min(nextStep, screens.length - 1));
  updateWizard();
}

function animateToStep(nextStep) {
  if (transitionLock || nextStep === currentStep) {
    return;
  }

  transitionLock = true;
  const activeScreen = screens[currentStep];
  activeScreen.classList.add("is-leaving");

  window.setTimeout(() => {
    activeScreen.classList.remove("is-active", "is-leaving");
    currentStep = Math.max(0, Math.min(nextStep, screens.length - 1));
    updateWizard();
    transitionLock = false;
  }, 150);
}

function advanceFromCurrentStep() {
  const isLastStep = currentStep === screens.length - 1;

  if (isLastStep) {
    renderResult();
    resultCard.classList.remove("is-hidden");
    resultCard.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  resultCard.classList.add("is-hidden");
  animateToStep(currentStep + 1);
}

function syncSelectedStates() {
  form.querySelectorAll(".choice").forEach((choice) => {
    const input = choice.querySelector("input");
    choice.classList.toggle("is-selected", Boolean(input?.checked));
  });
}

function handleAnswerSelection() {
  syncSelectedStates();
  updateWizard();
  window.setTimeout(() => {
    if (isStepAnswered(screens[currentStep])) {
      advanceFromCurrentStep();
    }
  }, 220);
}

inputs.forEach((input) => {
  input.addEventListener("change", handleAnswerSelection);
  input.addEventListener("click", () => {
    if (input.checked) {
      handleAnswerSelection();
    }
  });
});

form.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");

  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const action = button.dataset.action;

  if (action === "back") {
    resultCard.classList.add("is-hidden");
    animateToStep(currentStep - 1);
    return;
  }
});

syncSelectedStates();
updateWizard();
