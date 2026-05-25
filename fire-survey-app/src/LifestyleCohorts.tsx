import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line
} from 'recharts';
import { Fold, formatCurrency, getMedian, formatPercent } from './AnalysisComponents';
import type { SurveyRecord } from './types';
import _ from 'lodash';

export const LifestyleCohorts: React.FC<{ data: SurveyRecord[] }> = ({ data }) => {
  
  const parentingData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.children !== null && d.savingsRate !== null), 'children');
    return ['0', '1', '2', '3'].map(kids => ({
      kids: `${kids} Children`,
      medianSavings: getMedian(groups[kids]?.map(i => i.savingsRate! * 100) || [])
    }));
  }, [data]);

  const incomeKidsData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.children !== null && d.totalIncome), 'children');
    return ['0', '1', '2', '3'].map(kids => ({
      kids: `${kids} Children`,
      medianIncome: getMedian(groups[kids]?.map(i => i.totalIncome!) || [])
    }));
  }, [data]);

  const nwKidsData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.children !== null && d.netWorth !== null), 'children');
    return ['0', '1', '2', '3'].map(kids => ({
      kids: `${kids} Children`,
      medianNW: getMedian(groups[kids]?.map(i => i.netWorth!) || [])
    }));
  }, [data]);

  const marriageData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.householdSize && d.fiProgress !== null), 'householdSize');
    return ['1', '2'].map(size => ({
      label: size === '1' ? 'Single' : 'Dual+',
      medianProgress: getMedian(groups[size]?.map(i => i.fiProgress!) || [])
    }));
  }, [data]);

  const housingRatioData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.assetPrimaryResidence !== null && d.netWorth !== null), d => {
      const nw = d.netWorth!;
      if (nw < 500000) return '<500k';
      if (nw < 1000000) return '500k-1M';
      if (nw < 2500000) return '1M-2.5M';
      return '2.5M+';
    });
    const order = ['<500k', '500k-1M', '1M-2.5M', '2.5M+'];
    return order.map(range => ({
      range,
      medianHousingRatio: getMedian(groups[range]?.map(i => (i.assetPrimaryResidence! / (i.totalAssets || 1)) * 100) || [])
    }));
  }, [data]);

  const relationshipData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.fiProgress !== null && d.relationshipStatus), 'relationshipStatus');
    const valid = ['Single, never married', 'Married', 'In a relationship, but not married', 'Domestic partnership', 'Divorced'];
    return valid.map(status => ({
      status: status.replace(', never married', '').replace(', but not married', ''),
      medianProgress: getMedian(groups[status]?.map(d => d.fiProgress!) || [])
    })).filter(d => d.medianProgress > 0);
  }, [data]);

  const incomeSourceData = React.useMemo(() => {
    const filtered = data.filter(d => d.totalIncome && d.totalIncome > 100000);
    return [
      { name: 'Wages', value: _.mean(filtered.map(d => d.incWages || 0)) },
      { name: 'Employer contribution', value: _.mean(filtered.map(d => d.incEmployer || 0)) },
      { name: 'Investments', value: _.mean(filtered.map(d => d.incInvestments || 0)) },
    ];
  }, [data]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <Fold title="Savings Rate by Household Size" description="Median savings rates (%) normalized by income relative to child count.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={parentingData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="kids" interval={0} axisLine={{ stroke: '#e2e8f0' }} />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="medianSavings" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Household Income by Family Size" description="Median annual household income relative to child count.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={incomeKidsData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="kids" interval={0} axisLine={{ stroke: '#e2e8f0' }} />
            <YAxis tickFormatter={formatCurrency} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Bar dataKey="medianIncome" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Median Net Worth by Family Size" description="Current median household net worth relative to child count.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={nwKidsData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="kids" interval={0} axisLine={{ stroke: '#e2e8f0' }} />
            <YAxis tickFormatter={formatCurrency} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Bar dataKey="medianNW" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="The Marriage Dividend" description="Comparison of median FI progress (%) between Single and Dual+ income households.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={marriageData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="label" interval={0} />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="medianProgress" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="FI Progress by Relationship Status" description="Median FI progress percentage based on self-reported relationship status.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={relationshipData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="status" fontSize={10} axisLine={{ stroke: '#e2e8f0' }} />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="medianProgress" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Mean Income Mix (>$100k Earners)" description="Breakdown of average income sources for high-earning households.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={incomeSourceData} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.1} />
            <XAxis type="number" tickFormatter={formatCurrency} />
            <YAxis dataKey="name" type="category" width={80} fontSize={10} axisLine={{ stroke: '#e2e8f0' }} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Primary Residence Equity Ratio" description="Residence value as a % of Total Assets across wealth cohorts.">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={housingRatioData} margin={{ bottom: 30, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="range" interval={0} axisLine={{ stroke: '#e2e8f0' }} />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Line type="monotone" dataKey="medianHousingRatio" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </Fold>
    </div>
  );
};
