import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Fold, getMedian, formatPercent, formatCurrency } from './AnalysisComponents';
import type { SurveyRecord } from './types';
import _ from 'lodash';

export const RiskBehavior: React.FC<{ data: SurveyRecord[] }> = ({ data }) => {
  
  const swrData = React.useMemo(() => {
    const types = ['Lean', 'Standard', 'Chubby', 'Fat'];
    const groups = _.groupBy(data.filter(d => d.fireType && d.swr), 'fireType');
    return types.map(type => ({
      type,
      medianSWR: getMedian(groups[type]?.map(i => i.swr!) || [])
    }));
  }, [data]);

  const specGroupedData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.fiProgress !== null && (d.assetSpeculative || 0) > 0), d => {
      const p = d.fiProgress!;
      if (p < 25) return '0-25%';
      if (p < 50) return '25-50%';
      if (p < 75) return '50-75%';
      return '75%+';
    });
    const order = ['0-25%', '25-50%', '50-75%', '75%+'];
    return order.map(range => ({
      range,
      medianSpecRatio: getMedian(groups[range]?.map(i => {
        const total = i.totalAssets || 1;
        return (i.assetSpeculative || 0) / total * 100;
      }) || [])
    }));
  }, [data]);

  const categorizationData = React.useMemo(() => {
    const categorized = data.filter(d => d.expHousing && d.expNecessities);
    const nonCategorized = data.filter(d => !d.expHousing && !d.expNecessities && d.totalExpenses);
    return [
      { name: 'Trackers', medianNW: getMedian(categorized.map(d => d.netWorth || 0)), medianIncome: getMedian(categorized.map(d => d.totalIncome || 0)) },
      { name: 'Non-Trackers', medianNW: getMedian(nonCategorized.map(d => d.netWorth || 0)), medianIncome: getMedian(nonCategorized.map(d => d.totalIncome || 0)) }
    ];
  }, [data]);

  const personalImpactData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.age_group && d.impactPersonal), 'age_group');
    const order = ['18-25', '26-30', '31-35', '36-40', '41-45', '46-50', '51+'];
    const sentiments = ['Increased my planned RE date', 'No change', 'Decreased my planned RE date'];
    return order.map(age => {
      const bin = groups[age] || [];
      const row: any = { age };
      sentiments.forEach(s => {
        row[s] = (bin.filter(d => d.impactPersonal === s).length / (bin.length || 1)) * 100;
      });
      return row;
    });
  }, [data]);

  const bufferData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.totalExpenses && d.expectedSpend), d => {
      const nw = d.netWorth!;
      if (nw < 500000) return '<500k';
      if (nw < 1000000) return '500k-1M';
      if (nw < 2500000) return '1M-2.5M';
      return '2.5M+';
    });
    const order = ['<500k', '500k-1M', '1M-2.5M', '2.5M+'];
    return order.map(range => ({
      range,
      medianBuffer: getMedian(groups[range]?.map(i => (i.expectedSpend! / i.totalExpenses!) * 100) || [])
    }));
  }, [data]);

  const techSentimentData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.age_group && d.impactTech), 'age_group');
    const order = ['18-25', '26-30', '31-35', '36-40', '41-45', '46-50', '51+'];
    const sentiments = ['Increased my planned RE date', 'No change', 'Decreased my planned RE date'];
    
    return order.map(age => {
      const bin = groups[age] || [];
      const row: any = { age };
      sentiments.forEach(s => {
        row[s] = (bin.filter(d => d.impactTech === s).length / (bin.length || 1)) * 100;
      });
      return row;
    });
  }, [data]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <Fold title="Safe Withdrawal Rate by Segment" description="Median target SWR (%) across defined FIRE cohorts.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={swrData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="type" interval={0} />
            <YAxis unit="%" domain={[3, 4.5]} />
            <Tooltip formatter={(v: any) => `${Number(v).toFixed(2)}%`} />
            <Bar dataKey="medianSWR" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Expense Trackers vs. Non-Trackers" description="Comparing median wealth metrics for those who provide itemized expenses vs. those who don't.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={categorizationData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="name" interval={0} />
            <YAxis tickFormatter={formatCurrency} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Legend />
            <Bar dataKey="medianIncome" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="medianNW" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Speculative Asset Allocation by Progress" description="Median Speculative assets as a % of Portfolio relative to FI progress (for those with speculative holdings).">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={specGroupedData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="range" interval={0} />
            <YAxis unit="%" />
            <Tooltip formatter={(v: any) => formatPercent(Number(v))} />
            <Bar dataKey="medianSpecRatio" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Personal Circumstances Impact" description="% of respondents within each age group reporting personal health/circumstances delayed their RE plans.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={personalImpactData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="age" />
            <YAxis unit="%" />
            <Tooltip formatter={(v: any) => `${Number(v).toFixed(1)}%`} />
            <Legend />
            <Bar dataKey="Increased my planned RE date" name="Delayed" stackId="a" fill="#ef4444" />
            <Bar dataKey="No change" name="Neutral" stackId="a" fill="#94a3b8" />
            <Bar dataKey="Decreased my planned RE date" name="Accelerated" stackId="a" fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Impact of Tech on FIRE Timeline" description="% of respondents within each age group reporting tech advancements accelerated/delayed their plans.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={techSentimentData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="age" />
            <YAxis unit="%" />
            <Tooltip formatter={(v: any) => `${Number(v).toFixed(1)}%`} />
            <Legend />
            <Bar dataKey="Decreased my planned RE date" name="Accelerated" stackId="a" fill="#10b981" />
            <Bar dataKey="No change" name="Neutral" stackId="a" fill="#94a3b8" />
            <Bar dataKey="Increased my planned RE date" name="Delayed" stackId="a" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Retirement Spend Expansion" description="Expected retirement spend as a % of current annual expenses.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={bufferData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="range" interval={0} />
            <YAxis unit="%" />
            <Tooltip formatter={(v: any) => `${Number(v).toFixed(1)}%`} />
            <Bar dataKey="medianBuffer" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>
    </div>
  );
};
