(function () {
  const FINANCE_REFERENCE_EUR = 1091;
  const MINIMUM_POINTS = 6;

  const GERMAN_POINTS = {
    A1: 0,
    A2: 1,
    B1: 2,
    B2plus: 3,
  };

  const EXPERIENCE_POINTS = {
    0: 0,
    2: 2,
    3: 3,
  };

  const AGE_POINTS = {
    under35: 2,
    "35to39": 1,
    "40plus": 0,
  };

  const BREAKDOWN_LABELS = {
    partialRecognition: "Kismi denklik / telafi sarti",
    shortageOccupation: "Ihtiyac duyulan meslek alani",
    experience: "Mesleki deneyim",
    germanLevel: "Almanca seviyesi",
    englishLevel: "Ingilizce C1+",
    ageBand: "Yas",
    germanyStay: "Onceki Almanya kalisi",
    partnerEligible: "Es / partner potansiyeli",
  };

  function boolFrom(value) {
    return value === "yes" || value === true;
  }

  function getBaseEligibility(formData) {
    const hasFormalQualification = boolFrom(formData.hasFormalQualification);
    const hasFullRecognition = boolFrom(formData.hasFullRecognition);
    const meetsLanguageThreshold = boolFrom(formData.meetsLanguageThreshold);

    if (hasFullRecognition) {
      return {
        eligible: true,
        route: "skilled-worker",
        blocker: null,
      };
    }

    if (!hasFormalQualification) {
      return {
        eligible: false,
        route: "points",
        blocker:
          "Devletce taninan bir diploma veya en az 2 yillik mesleki yeterlilik olmadan puan sistemiyle basvuru tabani olusmuyor.",
      };
    }

    if (!meetsLanguageThreshold) {
      return {
        eligible: false,
        route: "points",
        blocker:
          "Puan sistemi icin en az Almanca A1 veya Ingilizce B2 duzeyinde belge gerekiyor.",
      };
    }

    return {
      eligible: true,
      route: "points",
      blocker: null,
    };
  }

  function getBreakdown(formData) {
    return [
      {
        key: "partialRecognition",
        label: BREAKDOWN_LABELS.partialRecognition,
        points: boolFrom(formData.partialRecognition) ? 4 : 0,
      },
      {
        key: "shortageOccupation",
        label: BREAKDOWN_LABELS.shortageOccupation,
        points: boolFrom(formData.shortageOccupation) ? 1 : 0,
      },
      {
        key: "experience",
        label: BREAKDOWN_LABELS.experience,
        points: EXPERIENCE_POINTS[formData.experience] ?? 0,
      },
      {
        key: "germanLevel",
        label: BREAKDOWN_LABELS.germanLevel,
        points: GERMAN_POINTS[formData.germanLevel] ?? 0,
      },
      {
        key: "englishLevel",
        label: BREAKDOWN_LABELS.englishLevel,
        points: boolFrom(formData.englishLevel) ? 1 : 0,
      },
      {
        key: "ageBand",
        label: BREAKDOWN_LABELS.ageBand,
        points: AGE_POINTS[formData.ageBand] ?? 0,
      },
      {
        key: "germanyStay",
        label: BREAKDOWN_LABELS.germanyStay,
        points: boolFrom(formData.germanyStay) ? 1 : 0,
      },
      {
        key: "partnerEligible",
        label: BREAKDOWN_LABELS.partnerEligible,
        points: boolFrom(formData.partnerEligible) ? 1 : 0,
      },
    ];
  }

  function calculateOpportunityCard(formData) {
    const eligibility = getBaseEligibility(formData);
    const breakdown = getBreakdown(formData);
    const totalPoints = breakdown.reduce((sum, item) => sum + item.points, 0);

    if (!eligibility.eligible) {
      return {
        financeReferenceEur: FINANCE_REFERENCE_EUR,
        minimumPoints: MINIMUM_POINTS,
        route: eligibility.route,
        totalPoints: 0,
        eligible: false,
        qualifiedViaRecognition: false,
        status: "blocked",
        statusLabel: "Su haliyle yeterli gorunmuyor",
        summary: eligibility.blocker,
        breakdown,
      };
    }

    if (eligibility.route === "skilled-worker") {
      return {
        financeReferenceEur: FINANCE_REFERENCE_EUR,
        minimumPoints: MINIMUM_POINTS,
        route: "skilled-worker",
        totalPoints,
        eligible: true,
        qualifiedViaRecognition: true,
        status: "recognised",
        statusLabel: "Puan sistemine girmeden basvuru yolu olabilir",
        summary:
          "Almanya'da tam denklik veya Almanya'dan alinmis diploma durumunda Firsat Karti icin puan sistemine girmeden Fachkraft yolu gundeme gelebilir. Yine de finansman ve belge kontrolu ayrica incelenir.",
        breakdown,
      };
    }

    const reachedThreshold = totalPoints >= MINIMUM_POINTS;

    return {
      financeReferenceEur: FINANCE_REFERENCE_EUR,
      minimumPoints: MINIMUM_POINTS,
      route: "points",
      totalPoints,
      eligible: reachedThreshold,
      qualifiedViaRecognition: false,
      status: reachedThreshold ? "pass" : "below",
      statusLabel: reachedThreshold
        ? "Muhtemelen puan esigini karsiliyorsun"
        : "Puan esiginin altinda gorunuyorsun",
      summary: reachedThreshold
        ? `Sectigin bilgilere gore yaklasik ${totalPoints} puan gorunuyorsun. Bu tabloyla puan barajini geciyor olabilirsin; basvuruda belgelerin guncelligi ve resmi degerlendirme belirleyici olur.`
        : `Sectigin bilgilere gore yaklasik ${totalPoints} puan cikiyor. Mevcut bilgilerle 6 puan esiginin altindasin; dil seviyesi, deneyim veya denklik durumun sonucu degistirebilir.`,
      breakdown,
    };
  }

  window.OpportunityCardCalculator = {
    calculateOpportunityCard,
  };
})();
