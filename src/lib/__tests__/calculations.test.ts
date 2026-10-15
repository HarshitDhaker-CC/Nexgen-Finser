import { describe, it, expect } from 'vitest';
import {
  calculateWealthProjection,
  formatIndianCurrency,
  formatRupee,
  formatPercent,
  type WealthStudioInputs,
} from '../calculations';

describe('Wealth Projection Calculations Engine', () => {
  const baseInputs: WealthStudioInputs = {
    lumpsumAmount: 100000,
    sipAmount: 10000,
    sipStepUpPercent: 0,
    annualReturnPercent: 12,
    totalDurationYears: 10,
    sipStopYear: 10,
    withdrawalStartYear: 11, // no withdrawal in 10-year span
    withdrawalReturnPercent: 8,
    monthlySwpAmount: 0,
    swpStepUpPercent: 0,
  };

  it('calculates deterministic accumulation without step-up', () => {
    const result = calculateWealthProjection(baseInputs);

    expect(result.yearlyData).toHaveLength(10);
    // Total invested = lumpsum (1,00,000) + 120 months * 10,000 = 13,00,000
    expect(result.totalInvestment).toBe(1300000);
    expect(result.finalCorpus).toBeGreaterThan(result.totalInvestment);
    expect(result.totalReturns).toBeCloseTo(result.finalCorpus - result.totalInvestment, 2);
    expect(result.wealthMultiplier).toBeGreaterThan(1);

    // Verify annual progression: each year corpus increases
    for (let i = 1; i < result.yearlyData.length; i++) {
      expect(result.yearlyData[i].corpus).toBeGreaterThan(result.yearlyData[i - 1].corpus);
      expect(result.yearlyData[i].totalInvested).toBeGreaterThan(result.yearlyData[i - 1].totalInvested);
    }
  });

  it('correctly handles step-up SIP', () => {
    const withoutStepUp = calculateWealthProjection(baseInputs);
    const withStepUp = calculateWealthProjection({
      ...baseInputs,
      sipStepUpPercent: 10,
    });

    expect(withStepUp.totalInvestment).toBeGreaterThan(withoutStepUp.totalInvestment);
    expect(withStepUp.finalCorpus).toBeGreaterThan(withoutStepUp.finalCorpus);
  });

  it('handles 0% annual return without crashing or producing NaN', () => {
    const result = calculateWealthProjection({
      ...baseInputs,
      annualReturnPercent: 0,
    });

    // At 0% return, final corpus should exactly equal total investment (within floating point precision)
    expect(result.finalCorpus).toBeCloseTo(result.totalInvestment, 0);
    expect(result.totalReturns).toBeCloseTo(0, 0);
    expect(result.wealthMultiplier).toBeCloseTo(1, 1);
  });

  it('handles Phase 2 (Wealth Preservation) when SIP stops before total duration', () => {
    const result = calculateWealthProjection({
      ...baseInputs,
      totalDurationYears: 15,
      sipStopYear: 5, // SIP runs for 5 years, then pure compounding for 10 years
      withdrawalStartYear: 16,
    });

    expect(result.yearlyData).toHaveLength(15);
    // Years 1-5 are Phase 1
    expect(result.yearlyData[4].phase).toBe(1);
    // Years 6-15 are Phase 2
    expect(result.yearlyData[5].phase).toBe(2);
    expect(result.yearlyData[14].phase).toBe(2);

    // Total invested must stop growing after year 5
    const investedAtYear5 = result.yearlyData[4].totalInvested;
    expect(result.yearlyData[14].totalInvested).toBe(investedAtYear5);
    // Corpus in Phase 2 should continue growing from compounding alone
    expect(result.finalCorpus).toBeGreaterThan(result.corpusAtSipStop);
  });

  it('handles Phase 3 SWP distribution and tracks total withdrawals', () => {
    const result = calculateWealthProjection({
      lumpsumAmount: 5000000, // 50 Lakhs initial corpus
      sipAmount: 0,
      sipStepUpPercent: 0,
      annualReturnPercent: 10,
      totalDurationYears: 10,
      sipStopYear: 1,
      withdrawalStartYear: 2, // SWP starts at Year 2
      withdrawalReturnPercent: 8,
      monthlySwpAmount: 30000,
      swpStepUpPercent: 5,
    });

    expect(result.totalSwpWithdrawn).toBeGreaterThan(0);
    expect(result.yearlyData.some((y) => y.phase === 3)).toBe(true);
    // Mathematical identity: finalCorpus + totalSwpWithdrawn - totalInvestment === totalReturns
    expect(result.finalCorpus + result.totalSwpWithdrawn - result.totalInvestment).toBeCloseTo(
      result.totalReturns,
      0
    );
  });

  it('gracefully handles corpus exhaustion in SWP phase without negative numbers', () => {
    const result = calculateWealthProjection({
      lumpsumAmount: 100000, // Small corpus
      sipAmount: 0,
      sipStepUpPercent: 0,
      annualReturnPercent: 5,
      totalDurationYears: 10,
      sipStopYear: 1,
      withdrawalStartYear: 2,
      withdrawalReturnPercent: 5,
      monthlySwpAmount: 100000, // Very aggressive withdrawal
      swpStepUpPercent: 0,
    });

    // Corpus must bottom out at 0, not negative
    expect(result.finalCorpus).toBe(0);
    for (const year of result.yearlyData) {
      expect(year.corpus).toBeGreaterThanOrEqual(0);
    }
  });

  it('protects against extreme negative return rates (<= -100%)', () => {
    const result = calculateWealthProjection({
      ...baseInputs,
      annualReturnPercent: -100,
    });

    expect(Number.isNaN(result.finalCorpus)).toBe(false);
    expect(Number.isNaN(result.totalReturns)).toBe(false);
  });
});

describe('Indian Currency Formatters', () => {
  it('formats Crores correctly', () => {
    expect(formatIndianCurrency(15000000)).toBe('₹1.50 Cr');
    expect(formatIndianCurrency(10000000)).toBe('₹1.00 Cr');
  });

  it('formats Lakhs correctly', () => {
    expect(formatIndianCurrency(550000)).toBe('₹5.50 L');
    expect(formatIndianCurrency(100000)).toBe('₹1.00 L');
  });

  it('formats Thousands correctly', () => {
    expect(formatIndianCurrency(25000)).toBe('₹25.0 K');
  });

  it('formats smaller numbers correctly', () => {
    expect(formatIndianCurrency(500)).toBe('₹500');
  });

  it('formats negative values with minus sign', () => {
    expect(formatIndianCurrency(-250000)).toBe('-₹2.50 L');
  });

  it('formats percentages with sign', () => {
    expect(formatPercent(12.5)).toBe('+12.5%');
    expect(formatPercent(-4.2)).toBe('-4.2%');
    expect(formatPercent(0)).toBe('+0.0%');
  });

  it('formats Indian rupee locale format', () => {
    const formatted = formatRupee(100000);
    expect(formatted).toContain('1,00,000');
  });
});
