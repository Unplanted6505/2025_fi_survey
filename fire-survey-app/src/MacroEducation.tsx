import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Legend
} from 'recharts';
import { Fold, formatCurrency, getMedian, formatPercent } from './AnalysisComponents';
import type { SurveyRecord } from './types';
import _ from 'lodash';

export const MacroEducation: React.FC<{ data: SurveyRecord[] }> = ({ data }) => {
  
  const eduData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.education && d.netWorth !== null), 'education');
    const order = ["Bachelor's Degree", "Master's Degree", "Doctorate Degree", "Associate's Degree", "Some college, no degree"];
    return order.map(edu => ({
      edu: edu.replace(' Degree', '').replace("'s", ''),
      medianNW: getMedian(groups[edu]?.map(i => i.netWorth!) || [])
    }));
  }, [data]);

  const techData = React.useMemo(() => {
    const tech = data.filter(d => d.industry && d.industry.includes('Information Technology'));
    const others = data.filter(d => d.industry && !d.industry.includes('Information Technology'));
    return [
      { name: 'Tech', medianIncome: getMedian(tech.map(d => d.totalIncome || 0)), medianNW: getMedian(tech.map(d => d.netWorth || 0)) },
      { name: 'Others', medianIncome: getMedian(others.map(d => d.totalIncome || 0)), medianNW: getMedian(others.map(d => d.netWorth || 0)) }
    ];
  }, [data]);

  const fiNumberAgeData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.age_group && d.fiNumber), 'age_group');
    const order = ['18-25', '26-30', '31-35', '36-40', '41-45', '46-50', '51+'];
    return order.map(age => ({
      age,
      medianFINumber: getMedian(groups[age]?.map(d => d.fiNumber!) || [])
    })).filter(d => d.medianFINumber > 0);
  }, [data]);

  const homeOwnershipData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.housing && d.fiProgress !== null), 'housing');
    const categories = ['Own (with mortgage)', 'Own (no mortgage)', 'Rent', 'Live with family or friends'];
    return categories.map(cat => ({
      name: cat.replace(' (with mortgage)', ' (Mtg)').replace(' (no mortgage)', ' (Clear)').replace('Live with family or friends', 'Family/Friends'),
      medianProgress: getMedian(groups[cat]?.map(d => d.fiProgress!) || [])
    })).filter(d => d.medianProgress > 0);
  }, [data]);

  const industryRateData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.industry && d.savingsRate !== null), 'industry');
    return Object.entries(groups)
      .map(([name, items]) => ({
        name,
        medianRate: getMedian(items.map(i => i.savingsRate! * 100)),
        count: items.length
      }))
      .filter(d => d.count > 15)
      .sort((a,b) => b.medianRate - a.medianRate)
      .slice(0, 5);
  }, [data]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <Fold title="Median Net Worth by Education Level" description="Wealth accumulation cohorts grouped by highest degree attained.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={eduData} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.1} />
            <XAxis type="number" tickFormatter={formatCurrency} />
            <YAxis dataKey="edu" type="category" width={80} fontSize={10} axisLine={{ stroke: '#e2e8f0' }} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Bar dataKey="medianNW" fill="#3b82f6" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="The Tech Premium" description="Median Income and Net Worth: Information Technology vs. All Other Industries.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={techData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="name" interval={0} />
            <YAxis tickFormatter={formatCurrency} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Legend />
            <Bar dataKey="medianIncome" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="medianNW" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="FI Number Expectations by Age" description="Target Financial Independence number (median) across age groups.">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={fiNumberAgeData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="age" />
            <YAxis tickFormatter={formatCurrency} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Line type="monotone" dataKey="medianFINumber" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Home Ownership vs. FI Journey" description="Median FI progress percentage based on housing status.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={homeOwnershipData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="name" fontSize={10} />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="medianProgress" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Top 5 Industries by Savings Efficiency" description="Professional cohorts with the highest median savings rates (min. n=15).">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={industryRateData} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.1} />
            <XAxis type="number" unit="%" />
            <YAxis dataKey="name" type="category" width={80} fontSize={9} axisLine={{ stroke: '#e2e8f0' }} />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="medianRate" fill="#10b981" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>
    </div>
  );
};
