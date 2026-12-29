import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { calculateEmi, formatInrExact } from '@/utils/format';

interface EmiCalculatorProps {
  vehiclePrice: number;
  vehicleName: string;
}

export function EmiCalculator({ vehiclePrice, vehicleName }: EmiCalculatorProps) {
  const defaultDownPayment = Math.round(vehiclePrice * 0.2);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureMonths, setTenureMonths] = useState(60);

  const downPayment = Math.round((vehiclePrice * downPaymentPercent) / 100) || defaultDownPayment;
  const loanPrincipal = Math.max(0, vehiclePrice - downPayment);

  const emi = useMemo(
    () => calculateEmi(loanPrincipal, interestRate, tenureMonths),
    [loanPrincipal, interestRate, tenureMonths]
  );

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/30 bg-red-600/15 text-red-400">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white">EMI Calculator</h3>
            <p className="text-xs text-zinc-400">Estimate monthly finance for {vehicleName}</p>
          </div>
        </div>
        <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-300 sm:inline">
          Indicative INR Estimate
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-6 lg:col-span-7">
          {/* Down Payment */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-300">
                Down Payment ({downPaymentPercent}%)
              </span>
              <span className="font-mono font-semibold text-white">
                {formatInrExact(downPayment)}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={70}
              step={5}
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="av-slider w-full"
              aria-label="Down payment percentage"
            />
            <div className="mt-1 flex justify-between text-[10px] text-zinc-500">
              <span>10%</span>
              <span>40%</span>
              <span>70%</span>
            </div>
          </div>

          {/* Interest Rate */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-300">Interest Rate (p.a.)</span>
              <span className="font-mono font-semibold text-white">
                {interestRate.toFixed(2)}%
              </span>
            </div>
            <input
              type="range"
              min={7.0}
              max={14.0}
              step={0.1}
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="av-slider w-full"
              aria-label="Annual interest rate"
            />
            <div className="mt-1 flex justify-between text-[10px] text-zinc-500">
              <span>7.0%</span>
              <span>10.5%</span>
              <span>14.0%</span>
            </div>
          </div>

          {/* Tenure */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-300">Loan Tenure</span>
              <span className="font-mono font-semibold text-white">
                {tenureMonths} months ({(tenureMonths / 12).toFixed(1).replace(/\.0$/, '')} yrs)
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={84}
              step={12}
              value={tenureMonths}
              onChange={(e) => setTenureMonths(Number(e.target.value))}
              className="av-slider w-full"
              aria-label="Loan tenure in months"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {[24, 36, 48, 60, 72, 84].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTenureMonths(m)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                    tenureMonths === m
                      ? 'border-red-500 bg-red-600/20 text-white'
                      : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                  }`}
                >
                  {m / 12} yr
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Result Summary */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-zinc-950/80 p-5 lg:col-span-5">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-zinc-400 uppercase">
              Estimated Monthly EMI
            </p>
            <p className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
              {formatInrExact(emi.monthlyEmi)}
              <span className="ml-1 text-sm font-normal text-zinc-500">/mo</span>
            </p>

            {/* Breakdown bar */}
            <div className="mt-5">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  style={{ width: `${emi.principalPercent}%` }}
                  className="bg-zinc-200 transition-all duration-300"
                />
                <div
                  style={{ width: `${emi.interestPercent}%` }}
                  className="bg-red-600 transition-all duration-300"
                />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-zinc-200" />
                  Principal ({emi.principalPercent}%)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-600" />
                  Interest ({emi.interestPercent}%)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-white/[0.07] pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-400">Loan Amount</span>
              <span className="font-mono text-zinc-100">{formatInrExact(emi.principal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Total Interest</span>
              <span className="font-mono text-red-400">{formatInrExact(emi.totalInterest)}</span>
            </div>
            <div className="flex justify-between border-t border-white/[0.06] pt-2.5 font-semibold">
              <span className="text-white">Total Payable</span>
              <span className="font-mono text-white">{formatInrExact(emi.totalPayable)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
