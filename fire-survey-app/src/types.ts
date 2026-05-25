export interface SurveyRecord {
  status: string;
  householdSize: number | string | null;
  currency: string | null;
  politicalViews: number | null;
  age: string | null;
  age_group?: string;
  fiStatus: string | null;
  relationshipStatus: string | null;
  children: number | null;
  industry: string | null;
  role: string | null;
  education: string | null;
  housing: string | null;
  colIndex: number | null;
  isFI: string | null;
  isFI_Bool: boolean;
  fiNumber: number | null;
  fiProgress: number | null;
  isRetired: string | null;
  swr: number | null;
  hasInheritance: string | null;
  expectedSpend: number | null;
  workAfterFI: string | null;
  withdrawalRateDollar: number | null;
  withdrawalRatePercent: number | null;
  fireType: string | null;
  targetRetirementAge: number | string | null;
  impactClimate: string | null;
  impactInflation: string | null;
  impactWar: string | null;
  impactTech: string | null;
  impactPersonal: string | null;
  // Assets
  assetPrimaryResidence: number | null;
  assetBrokerage: number | null;
  assetRetirement: number | null;
  assetCash: number | null;
  assetDedicated: number | null;
  assetSpeculative: number | null;
  assetInvestmentProp: number | null;
  totalAssets: number | null;
  totalDebt: number | null;
  // Debt
  debtMortgage: number | null;
  debtStudent: number | null;
  debtConsumer: number | null;
  // Expenses
  expHousing: number | null;
  expUtilities: number | null;
  expTransport: number | null;
  expNecessities: number | null;
  expLuxuries: number | null;
  expChildren: number | null;
  expHealthcare: number | null;
  expCharity: number | null;
  expEducation: number | null;
  expTaxes: number | null;
  totalExpenses: number | null;
  // Income
  incWages: number | null;
  incEmployer: number | null;
  incInvestments: number | null;
  totalIncome: number | null;
  // Derived
  netWorth: number | null;
  savingsRate: number | null;
  liquidity: number | null;
}
