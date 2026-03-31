import assert from "node:assert/strict";
import { calculateOpportunityCard } from "./calculator.js";

function createBase(overrides = {}) {
  return {
    hasFormalQualification: "yes",
    hasFullRecognition: "no",
    meetsLanguageThreshold: "yes",
    partialRecognition: "no",
    shortageOccupation: "no",
    experience: "0",
    germanLevel: "A1",
    englishLevel: "no",
    ageBand: "40plus",
    germanyStay: "no",
    partnerEligible: "no",
    ...overrides,
  };
}

const aboveThreshold = calculateOpportunityCard(
  createBase({
    partialRecognition: "yes",
    experience: "2",
    ageBand: "under35",
  }),
);

assert.equal(aboveThreshold.totalPoints, 8);
assert.equal(aboveThreshold.status, "pass");

const exactlyThreshold = calculateOpportunityCard(
  createBase({
    experience: "2",
    germanLevel: "B1",
    ageBand: "under35",
  }),
);

assert.equal(exactlyThreshold.totalPoints, 6);
assert.equal(exactlyThreshold.status, "pass");

const belowThreshold = calculateOpportunityCard(
  createBase({
    germanLevel: "A2",
    ageBand: "35to39",
  }),
);

assert.equal(belowThreshold.totalPoints, 2);
assert.equal(belowThreshold.status, "below");

const blockedByLanguage = calculateOpportunityCard(
  createBase({
    meetsLanguageThreshold: "no",
    germanLevel: "B2plus",
    experience: "3",
  }),
);

assert.equal(blockedByLanguage.status, "blocked");
assert.equal(blockedByLanguage.totalPoints, 0);

const recognisedRoute = calculateOpportunityCard(
  createBase({
    hasFullRecognition: "yes",
    germanLevel: "B2plus",
  }),
);

assert.equal(recognisedRoute.status, "recognised");
assert.equal(recognisedRoute.route, "skilled-worker");

console.log("All calculator scenarios passed.");
