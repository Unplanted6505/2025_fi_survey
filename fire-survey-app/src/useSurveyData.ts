import { useMemo, useState } from 'react';
import rawData from './data/survey_data.json';
import type { SurveyRecord } from './types';
import _ from 'lodash';

const data = rawData as any as SurveyRecord[];

export function useSurveyData() {
  const [filters, setFilters] = useState<{
    fireType: string | null;
    age: string | null;
  }>({
    fireType: null,
    age: null,
  });

  const filteredData = useMemo(() => {
    return data.filter((d) => {
      if (filters.fireType && d.fireType !== filters.fireType) return false;
      if (filters.age && d.age !== filters.age) return false;
      return true;
    });
  }, [filters]);

  const globalMedians = useMemo(() => {
    const getMedianLocal = (arr: (number | null)[]) => {
      const clean = arr.filter((v): v is number => v !== null && typeof v === 'number' && !isNaN(v));
      if (clean.length === 0) return 0;
      const sorted = _.sortBy(clean);
      const n = sorted.length;
      return n % 2 === 0 ? (sorted[n/2 - 1] + sorted[n/2]) / 2 : sorted[Math.floor(n/2)];
    };

    return {
      netWorth: getMedianLocal(filteredData.map(d => d.netWorth)),
      income: getMedianLocal(filteredData.map(d => d.totalIncome)),
      savingsRate: getMedianLocal(filteredData.map(d => d.savingsRate)),
      count: filteredData.length,
    };
  }, [filteredData]);

  const toggleFilter = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? null : value,
    }));
  };

  return {
    data: filteredData,
    allData: data,
    globalMedians,
    filters,
    toggleFilter,
  };
}
