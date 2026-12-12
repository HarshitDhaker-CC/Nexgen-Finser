/**
 * Pure, deterministic mathematical formulas for Nexgen Finser's
 * illustrative financial calculators.
 *
 * All outputs are strictly hypothetical mathematical illustrations
 * based on user-supplied assumptions and do not predict actual returns.
 */

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export interface IllustrationResult {
  invested: number;
  estimatedValue: number;
  estimatedGain: number;
}

export function calculateSIP(
  monthlySip: number,
  years: number,
  annualReturnPct: number
): IllustrationResult {
  return calculateStepUpSIP(monthlySip, years, annualReturnPct, 0);
}

export function calculateStepUpSIP(
  monthlySip: number,
  years: number,
  annualReturnPct: number,
  annualStepUpPct: number
): IllustrationResult {
  const sip = clamp(monthlySip, 0, 10_000_000);
  const yrs = Math.round(clamp(years, 1, 50));
  const rate = clamp(annualReturnPct, 0, 30);
  const stepUp = clamp(annualStepUpPct, 0, 50);

  const monthlyRate = rate > 0 ? Math.pow(1 + rate / 100, 1 / 12) - 1 : 0;
  let corpus = 0;
  let totalInvested = 0;
  let currentSip = sip;

  for (let y = 1; y <= yrs; y++) {
    if (y > 1 && stepUp > 0) {
      currentSip = currentSip * (1 + stepUp / 100);
    }
    for (let m = 0; m < 12; m++) {
      corpus = (corpus + currentSip) * (1 + monthlyRate);
      totalInvested += currentSip;
    }
  }

  const roundedInvested = Math.round(totalInvested);
  const roundedValue = Math.round(corpus);
  return {
    invested: roundedInvested,
    estimatedValue: roundedValue,
    estimatedGain: Math.max(0, roundedValue - roundedInvested),
  };
}

export function calculateLumpSum(
  principal: number,
  years: number,
  annualReturnPct: number
): IllustrationResult {
  const p = clamp(principal, 0, 1_000_000_000);
  const yrs = Math.round(clamp(years, 1, 50));
  const rate = clamp(annualReturnPct, 0, 30);

  const value = Math.round(p * Math.pow(1 + rate / 100, yrs));
  const invested = Math.round(p);
  return {
    invested,
    estimatedValue: value,
    estimatedGain: Math.max(0, value - invested),
  };
}

export function calculateInflation(
  currentCost: number,
  years: number,
  inflationPct: number
): { currentCost: number; futureCost: number; purchasingPowerLoss: number } {
  const cost = clamp(currentCost, 0, 1_000_000_000);
  const yrs = Math.round(clamp(years, 1, 50));
  const inf = clamp(inflationPct, 0, 20);

  const futureCost = Math.round(cost * Math.pow(1 + inf / 100, yrs));
  return {
    currentCost: Math.round(cost),
    futureCost,
    purchasingPowerLoss: Math.max(0, futureCost - Math.round(cost)),
  };
}

export function calculateGoalPlanning(
  targetToday: number,
  years: number,
  inflationPct: number,
  annualReturnPct: number
): {
  inflationAdjustedGoal: number;
  illustrativeMonthlySip: number;
  totalEstimatedContribution: number;
} {
  const target = clamp(targetToday, 0, 1_000_000_000);
  const yrs = Math.round(clamp(years, 1, 50));
  const inf = clamp(inflationPct, 0, 20);
  const rate = clamp(annualReturnPct, 0, 30);

  const futureGoal = target * Math.pow(1 + inf / 100, yrs);
  const monthlyRate = rate > 0 ? Math.pow(1 + rate / 100, 1 / 12) - 1 : 0;
  const months = yrs * 12;

  let monthlySip = 0;
  if (monthlyRate === 0) {
    monthlySip = futureGoal / months;
  } else {
    const factor = ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
    monthlySip = futureGoal / factor;
  }

  const roundedSip = Math.round(monthlySip);
  return {
    inflationAdjustedGoal: Math.round(futureGoal),
    illustrativeMonthlySip: roundedSip,
    totalEstimatedContribution: roundedSip * months,
  };
}

export function calculateRetirement(
  currentAge: number,
  retirementAge: number,
  monthlyExpenseToday: number,
  inflationPct: number,
  preRetireReturnPct: number,
  postRetireReturnPct: number,
  lifeExpectancyAge = 85
): {
  yearsToRetire: number;
  retirementYears: number;
  monthlyExpenseAtRetirement: number;
  estimatedCorpusNeeded: number;
  illustrativeMonthlySip: number;
} {
  const cAge = Math.round(clamp(currentAge, 18, 70));
  const rAge = Math.round(clamp(retirementAge, cAge + 1, 75));
  const lAge = Math.round(clamp(lifeExpectancyAge, rAge + 5, 100));
  const expense = clamp(monthlyExpenseToday, 0, 10_000_000);
  const inf = clamp(inflationPct, 0, 15);
  const preRate = clamp(preRetireReturnPct, 0, 25);
  const postRate = clamp(postRetireReturnPct, 0, 20);

  const yearsToRetire = rAge - cAge;
  const retirementYears = lAge - rAge;
  const monthlyExpenseAtRetirement = expense * Math.pow(1 + inf / 100, yearsToRetire);

  // Real rate of return during retirement
  const realAnnualRate = (1 + postRate / 100) / (1 + inf / 100) - 1;
  const realMonthlyRate =
    Math.abs(realAnnualRate) < 1e-6
      ? 0
      : Math.pow(1 + realAnnualRate, 1 / 12) - 1;
  const retireMonths = retirementYears * 12;

  let corpusNeeded = 0;
  if (Math.abs(realMonthlyRate) < 1e-7) {
    corpusNeeded = monthlyExpenseAtRetirement * retireMonths;
  } else {
    corpusNeeded =
      monthlyExpenseAtRetirement *
      ((1 - Math.pow(1 + realMonthlyRate, -retireMonths)) / realMonthlyRate);
  }

  const preMonthlyRate = preRate > 0 ? Math.pow(1 + preRate / 100, 1 / 12) - 1 : 0;
  const accumMonths = yearsToRetire * 12;
  let sipRequired = 0;
  if (preMonthlyRate === 0) {
    sipRequired = corpusNeeded / accumMonths;
  } else {
    const factor =
      ((Math.pow(1 + preMonthlyRate, accumMonths) - 1) / preMonthlyRate) *
      (1 + preMonthlyRate);
    sipRequired = corpusNeeded / factor;
  }

  return {
    yearsToRetire,
    retirementYears,
    monthlyExpenseAtRetirement: Math.round(monthlyExpenseAtRetirement),
    estimatedCorpusNeeded: Math.round(corpusNeeded),
    illustrativeMonthlySip: Math.round(sipRequired),
  };
}

export function calculateSWP(
  initialCorpus: number,
  monthlyWithdrawal: number,
  years: number,
  annualReturnPct: number
): {
  initialCorpus: number;
  totalWithdrawn: number;
  remainingCorpus: number;
} {
  let corpus = clamp(initialCorpus, 0, 1_000_000_000);
  const withdrawal = clamp(monthlyWithdrawal, 0, 10_000_000);
  const yrs = Math.round(clamp(years, 1, 50));
  const rate = clamp(annualReturnPct, 0, 25);

  const monthlyRate = rate > 0 ? Math.pow(1 + rate / 100, 1 / 12) - 1 : 0;
  let totalWithdrawn = 0;

  for (let m = 0; m < yrs * 12; m++) {
    if (corpus <= 0) break;
    corpus = corpus * (1 + monthlyRate);
    const actualWithdrawal = Math.min(corpus, withdrawal);
    corpus -= actualWithdrawal;
    totalWithdrawn += actualWithdrawal;
  }

  return {
    initialCorpus: Math.round(clamp(initialCorpus, 0, 1_000_000_000)),
    totalWithdrawn: Math.round(totalWithdrawn),
    remainingCorpus: Math.round(Math.max(0, corpus)),
  };
}
