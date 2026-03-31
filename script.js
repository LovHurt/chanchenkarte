import { calculateOpportunityCard } from "./calculator.js";

const form = document.querySelector("#opportunity-form");
const scoreValue = document.querySelector("#score-value");
const statusPill = document.querySelector("#status-pill");
const resultSummary = document.querySelector("#result-summary");
const breakdownList = document.querySelector("#breakdown-list");
const financeAmount = document.querySelector("#finance-amount");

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

function render() {
  const result = calculateOpportunityCard(getFormState(form));

  financeAmount.textContent = `${result.financeReferenceEur.toLocaleString("tr-TR")} €`;
  scoreValue.textContent = String(result.route === "skilled-worker" ? result.totalPoints : result.totalPoints);
  statusPill.textContent = result.statusLabel;
  resultSummary.textContent = result.summary;
  setStatusClass(result.status);
  renderBreakdown(result.breakdown);
}

form.addEventListener("input", render);
render();
