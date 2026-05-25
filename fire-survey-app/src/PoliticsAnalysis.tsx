import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Fold, getMedian, formatPercent } from './AnalysisComponents';
import type { SurveyRecord } from './types';
import _ from 'lodash';

export const PoliticsAnalysis: React.FC<{ data: SurveyRecord[] }> = ({ data }) => {
  
  const leanData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.politicalViews !== null), d => {
      const v = d.politicalViews!;
      if (v < 33) return 'Left';
      if (v < 66) return 'Center';
      return 'Right';
    });
    return ['Left', 'Center', 'Right'].map(view => {
      const bin = groups[view] || [];
      const changed = bin.filter(d => d.impactClimate && d.impactClimate !== 'No change').length;
      const willWork = bin.filter(d => d.workAfterFI === 'Yes').length;
      const expectInh = bin.filter(d => d.hasInheritance && d.hasInheritance !== 'N/A' && d.hasInheritance !== 'No').length;

      return {
        view,
        medianSR: getMedian(bin.map(d => (d.savingsRate || 0) * 100)),
        medianCharity: getMedian(bin.filter(d => d.expCharity !== null && d.totalIncome).map(d => (d.expCharity! / d.totalIncome!) * 100)) || 0,
        climateImpact: (changed / (bin.length || 1)) * 100,
        workAfterFI: (willWork / (bin.length || 1)) * 100,
        expectInheritance: (expectInh / (bin.length || 1)) * 100,
        count: bin.length
      };
    });
  }, [data]);

  const pessimismData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.politicalViews !== null), d => {
      const v = d.politicalViews!;
      if (v < 33) return 'Left';
      if (v < 66) return 'Center';
      return 'Right';
    });
    return ['Left', 'Center', 'Right'].map(view => {
      const bin = groups[view] || [];
      const inflationImpact = bin.filter(d => d.impactInflation && d.impactInflation.includes('Increased')).length;
      const warImpact = bin.filter(d => d.impactWar && d.impactWar.includes('Increased')).length;
      return {
        view,
        'Inflation Impact': (inflationImpact / (bin.length || 1)) * 100,
        'Geopolitics Impact': (warImpact / (bin.length || 1)) * 100,
      };
    });
  }, [data]);

  const fireTypePoliticsData = React.useMemo(() => {
    const groups = _.groupBy(data.filter(d => d.politicalViews !== null && d.fireType), d => {
      const v = d.politicalViews!;
      if (v < 33) return 'Left';
      if (v < 66) return 'Center';
      return 'Right';
    });
    const types = ['Lean', 'Standard', 'Chubby', 'Fat'];
    return ['Left', 'Center', 'Right'].map(view => {
      const bin = groups[view] || [];
      const row: any = { view };
      types.forEach(t => {
        row[t] = (bin.filter(d => d.fireType === t).length / (bin.length || 1)) * 100;
      });
      return row;
    });
  }, [data]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <Fold title="Retirement Philosophy: Work After FI" description="% of respondents in each cohort who intend to keep working for money after achieving financial independence.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={leanData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="view" />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="workAfterFI" name="% Intent to Work" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Inheritance Expectations by Leaning" description="% of respondents who expect a retirement-supplementing inheritance.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={leanData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="view" />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="expectInheritance" name="% Expecting Inheritance" fill="#ec4899" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Charitable Giving by Leaning" description="Median annual charity/tithing as a % of total income across political cohorts.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={leanData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="view" />
            <YAxis unit="%" />
            <Tooltip formatter={(v: any) => `${v.toFixed(2)}%`} />
            <Bar dataKey="medianCharity" name="Median Charity %" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Macro Pessimism by Leaning" description="% of respondents who increased their FI number or delayed retirement due to Inflation or Geopolitics.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={pessimismData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="view" />
            <YAxis unit="%" />
            <Tooltip formatter={(v: any) => `${v.toFixed(1)}%`} />
            <Legend />
            <Bar dataKey="Inflation Impact" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Geopolitics Impact" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="FIRE Segment Preference by Leaning" description="Distribution of FIRE aspirations (Lean to Fat) within political cohorts.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={fireTypePoliticsData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="view" />
            <YAxis unit="%" />
            <Tooltip formatter={(v: any) => `${v.toFixed(1)}%`} />
            <Legend />
            <Bar dataKey="Lean" stackId="a" fill="#94a3b8" />
            <Bar dataKey="Standard" stackId="a" fill="#3b82f6" />
            <Bar dataKey="Chubby" stackId="a" fill="#1e293b" />
            <Bar dataKey="Fat" stackId="a" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Climate Change Plan Impact" description="% of respondents who altered their FIRE plans due to climate change concerns.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={leanData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="view" />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="climateImpact" name="% Impacted" fill="#06b6d4" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>

      <Fold title="Median Savings Rate by Leaning" description="Comparing thriftiness (median savings rate) across the political spectrum.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={leanData} margin={{ bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
            <XAxis dataKey="view" />
            <YAxis unit="%" />
            <Tooltip formatter={(v) => formatPercent(Number(v))} />
            <Bar dataKey="medianSR" name="Median Savings Rate" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Fold>
    </div>
  );
};
