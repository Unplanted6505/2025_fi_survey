import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, Legend, LineChart, Line
} from 'recharts';
import { Fold, formatCurrency, formatPercent, getMedian } from './AnalysisComponents';
import type { SurveyRecord } from './types';
import _ from 'lodash';

export const WealthMechanics: React.FC<{ data: SurveyRecord[] }> = ({ data }) => {
  
  const inflectionData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.totalIncome && d.savingsRate !== null), d => {
      const inc = d.totalIncome!;
      if (inc < 50000) return '<50k';
      if (inc < 100000) return '50-100k';
      if (inc < 150000) return '100-150k';
      if (inc < 250000) return '150-250k';
      if (inc < 500000) return '250-500k';
      return '500k+';
    });
    const order = ['<50k', '50-100k', '100-150k', '150-250k', '250-500k', '500k+'];
    return order.map(range => ({
      range,
      medianSavings: getMedian(groups[range]?.map(i => i.savingsRate! * 100) || []),
      count: groups[range]?.length || 0
    })).filter(d => d.count >= 10);
  }, [data]);

  const crossoverData = React.useMemo(() => {
    const sorted = _.sortBy(data.filter(d => d.netWorth !== null), 'netWorth');
    const bins = 10;
    const binSize = Math.max(1, Math.floor(sorted.length / bins));
    return _.range(bins).map(i => {
      const bin = sorted.slice(i * binSize, (i + 1) * binSize);
      return {
        decile: `D${i+1}`,
        Brokerage: _.mean(bin.map(d => d.assetBrokerage || 0)) || 0,
        Retirement: _.mean(bin.map(d => d.assetRetirement || 0)) || 0,
      };
    });
  }, [data]);

  const savingsDecileData = React.useMemo(() => {
    const sorted = _.sortBy(data.filter(d => d.totalIncome && d.savingsRate !== null), 'totalIncome');
    const bins = 10;
    const binSize = Math.max(1, Math.floor(sorted.length / bins));
    return _.range(bins).map(i => {
      const bin = sorted.slice(i * binSize, (i + 1) * binSize);
      return {
        decile: `D${i+1}`,
        medianSR: getMedian(bin.map(d => d.savingsRate! * 100)),
        avgIncome: _.mean(bin.map(d => d.totalIncome!))
      };
    });
  }, [data]);

  const inheritanceData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.savingsRate !== null), d => {
      const h = d.hasInheritance;
      if (!h || h === 'N/A' || h === 'No') return 'No';
      return 'Yes';
    });
    return [
      { label: 'Expect Inheritance', rate: getMedian(groups['Yes']?.map(i => i.savingsRate! * 100) || []) },
      { label: 'No Inheritance', rate: getMedian(groups['No']?.map(i => i.savingsRate! * 100) || []) }
    ];
  }, [data]);

  const debtData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.fiProgress !== null), d => {
      const p = d.fiProgress!;
      if (p < 25) return '0-25%';
      if (p < 50) return '25-50%';
      if (p < 75) return '50-75%';
      return '75%+';
    });
    const order = ['0-25%', '25-50%', '50-75%', '75%+'];
    return order.map(range => {
      const bin = groups[range] || [];
      return {
        range,
        Mortgage: _.mean(bin.map(d => d.debtMortgage || 0)) || 0,
        Student: _.mean(bin.map(d => d.debtStudent || 0)) || 0,
        Consumer: _.mean(bin.map(d => d.debtConsumer || 0)) || 0,
      };
    });
  }, [data]);

  const velocityData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.age_group && d.netWorth !== null), 'age_group');
    const order = ['18-25', '26-30', '31-35', '36-40', '41-45', '46-50', '51+'];
    return order.map(age => ({
      age,
      medianNW: getMedian(groups[age]?.map(d => d.netWorth!) || [])
    })).filter(d => d.medianNW > 0);
  }, [data]);

  const taxData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.totalIncome && d.expTaxes && d.totalIncome > 50000), d => {
      const inc = d.totalIncome!;
      if (inc < 150000) return '100-150k';
      if (inc < 250000) return '150-250k';
      if (inc < 500000) return '250-500k';
      return '500k+';
    });
    const order = ['100-150k', '150-250k', '250-500k', '500k+'];
    return order.map(range => ({
      range,
      taxRate: _.mean(groups[range]?.map(d => (d.expTaxes! / d.totalIncome!) * 100) || [])
    }));
  }, [data]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <Fold title="Median Savings Rate by Income Tier" description="Savings rates (normalized) across annual household income brackets.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={inflectionData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="range" />
            <YAxis unit="%" />
            <Tooltip 
              formatter={(v) => formatPercent(Number(v))}
              labelFormatter={(label) => `Income: ${label}`}
            />
            <Bar dataKey="medianSavings" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Account Type Mix by Wealth Decile" description="Average balance of Taxable Brokerage vs. Retirement accounts (D1 = Lowest NW, D10 = Highest).">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={crossoverData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="decile" />
            <YAxis tickFormatter={formatCurrency} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Legend />
            <Area type="monotone" dataKey="Retirement" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
            <Area type="monotone" dataKey="Brokerage" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
          </AreaChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Savings Rate Elasticity" description="Median savings rate (%) across income deciles (D1 = Lowest Income, D10 = Highest).">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={savingsDecileData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="decile" interval={0} />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Line type="monotone" dataKey="medianSR" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Inheritance as a Savings Driver" description="Median savings rates (%) for those expecting an inheritance vs. those who are not.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={inheritanceData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="label" interval={0} fontSize={10} />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="rate" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Debt Composition by FI Progress" description="Average balances of Mortgage, Student, and Consumer debt relative to FI journey.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={debtData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="range" />
            <YAxis tickFormatter={formatCurrency} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Legend />
            <Bar dataKey="Mortgage" stackId="a" fill="#334155" />
            <Bar dataKey="Student" stackId="a" fill="#64748b" />
            <Bar dataKey="Consumer" stackId="a" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Wealth Velocity by Age" description="Median Net Worth growth across age brackets.">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={velocityData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="age" />
            <YAxis tickFormatter={formatCurrency} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Line type="monotone" dataKey="medianNW" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Effective Tax Rate Proxy" description="Average tax-to-income ratio for households earning >$100k (self-reported).">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={taxData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="range" />
            <YAxis unit="%" />
            <Tooltip formatter={(v: any) => `${Number(v).toFixed(1)}%`} />
            <Bar dataKey="taxRate" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>
    </div>
  );
};
