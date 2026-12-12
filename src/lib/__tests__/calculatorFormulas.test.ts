import { describe, it, expect } from 'vitest';
import {
  calculateSIP,
  calculateStepUpSIP,
  calculateLumpSum,
  calculateInflation,
  calculateGoalPlanning,
  calculateRetirement,
  calculateSWP,
} from '../calculatorFormulas';

describe('Illustrative Calculator Formulas', () => {
  it('calculates standard SIP accurately with 0% return edge case', () => {
    const zero = calculateSIP(10000, 10, 0);
    expect(zero.invested).toBe(1200000);
    expect(zero.estimatedValue).toBe(1200000);
    expect(zero.estimatedGain).toBe(0);

    const growth = calculateSIP(10000, 10, 12);
    expect(growth.invested).toBe(1200000);
    expect(growth.estimatedValue).toBeGreaterThan(growth.invested);
    expect(growth.estimatedGain).toBe(growth.estimatedValue - growth.invested);
  });

  it('calculates Step-Up SIP higher than flat SIP', () => {
    const flat = calculateSIP(10000, 15, 12);
    const stepUp = calculateStepUpSIP(10000, 15, 12, 10);
    expect(stepUp.invested).toBeGreaterThan(flat.invested);
    expect(stepUp.estimatedValue).toBeGreaterThan(flat.estimatedValue);
  });

  it('calculates Lump Sum compounding accurately', () => {
    const res = calculateLumpSum(100000, 10, 10);
    expect(res.invested).toBe(100000);
    expect(res.estimatedValue).toBe(Math.round(100000 * Math.pow(1.1, 10)));
  });

  it('calculates Inflation future cost accurately', () => {
    const res = calculateInflation(100000, 10, 6);
    expect(res.futureCost).toBe(Math.round(100000 * Math.pow(1.06, 10)));
    expect(res.purchasingPowerLoss).toBe(res.futureCost - 100000);
  });

  it('calculates Goal Planning monthly SIP without NaN', () => {
    const res = calculateGoalPlanning(2000000, 10, 6, 12);
    expect(res.inflationAdjustedGoal).toBeGreaterThan(2000000);
    expect(res.illustrativeMonthlySip).toBeGreaterThan(0);
    expect(Number.isFinite(res.illustrativeMonthlySip)).toBe(true);
  });

  it('calculates Retirement corpus and SIP safely', () => {
    const res = calculateRetirement(30, 60, 50000, 6, 12, 7, 85);
    expect(res.yearsToRetire).toBe(30);
    expect(res.retirementYears).toBe(25);
    expect(res.monthlyExpenseAtRetirement).toBeGreaterThan(50000);
    expect(res.estimatedCorpusNeeded).toBeGreaterThan(0);
    expect(res.illustrativeMonthlySip).toBeGreaterThan(0);
  });

  it('caps SWP withdrawals when corpus is exhausted', () => {
    const res = calculateSWP(100000, 20000, 5, 0);
    expect(res.totalWithdrawn).toBe(100000);
    expect(res.remainingCorpus).toBe(0);
  });
});
