import csv
import json
import os


MAPPING = {
    1: 'status',
    3: 'householdSize',
    5: 'currency',
    6: 'politicalViews',
    9: 'age',
    10: 'relationshipStatus',
    11: 'fiStatus',
    12: 'children',
    28: 'industry',
    30: 'role',
    49: 'education',
    54: 'housing',
    55: 'colIndex',
    56: 'isFI',
    57: 'fiNumber',
    58: 'fiProgress',
    59: 'isRetired',
    61: 'swr',
    65: 'hasInheritance', 
    67: 'expectedSpend',
    68: 'fireType',
    69: 'workAfterFI',
    70: 'targetRetirementAge',
    71: 'impactClimate',
    72: 'impactInflation',
    73: 'impactWar',
    74: 'impactTech',
    75: 'impactPersonal',
    80: 'withdrawalRateDollar',
    79: 'withdrawalRatePercent',
    85: 'assetPrimaryResidence',
    86: 'assetBrokerage',
    87: 'assetRetirement',
    88: 'assetCash',
    89: 'assetDedicated',
    90: 'assetSpeculative',
    91: 'assetInvestmentProp',
    93: 'totalAssets',
    94: 'debtStudent',
    95: 'debtMortgage',
    97: 'debtConsumer',
    101: 'totalDebt',
    103: 'expHousing',
    104: 'expUtilities',
    105: 'expTransport',
    106: 'expNecessities',
    107: 'expLuxuries',
    108: 'expChildren',
    110: 'invTaxAdvantaged',
    111: 'invTaxable',
    112: 'expCharity',
    113: 'expHealthcare',
    114: 'expTaxes',
    115: 'expEducation',
    118: 'totalExpenses',
    119: 'incWages',
    122: 'incEmployer',
    123: 'incInvestments',
    125: 'totalIncome'
}

def clean_val(val):
    if val is None: return None
    if isinstance(val, str):
        val = val.strip()
        if not val: return None
    try:
        if isinstance(val, str):
            clean_num = val.replace('$', '').replace(',', '').replace('%', '')
            if not clean_num: return None
            return float(clean_num) if '.' in clean_num else int(clean_num)
        return val
    except ValueError:
        return val

def normalize_fire_type(t):
    if not t: return None
    t = str(t).strip()
    if t == 'FI': return 'Standard'
    if t == 'FatFI': return 'Fat'
    if t == 'ChubbyFI': return 'Chubby'
    if t == 'LeanFI': return 'Lean'
    if 'Barista' in t: return 'Barista/Coast'
    return t

def process_data():
    processed_records = []
    
    with open(RAW_DATA_PATH, mode='r', encoding='utf-8-sig') as f:
        reader = csv.reader(f)
        next(reader)
        
        for row in reader:
            if not row or len(row) < 120:
                continue
            
            record = {}
            for idx, key in MAPPING.items():
                if idx < len(row):
                    record[key] = clean_val(row[idx])
            
            # Normalization
            record['fireType'] = normalize_fire_type(record.get('fireType'))
            record['isFI_Bool'] = str(record.get('isFI')).strip().lower() == 'yes'
            
            # Refine Housing
            housing = record.get('housing')
            mortgage = record.get('debtMortgage') or 0
            if housing == 'Own':
                record['housing'] = 'Own (with mortgage)' if mortgage > 0 else 'Own (no mortgage)'
            
            # Age grouping for charts
            age = str(record.get('age'))
            if any(x in age for x in ['51-55', '56-60', '61-65', '66-70', '71-75', '75+']):
                record['age_group'] = '51+'
            else:
                record['age_group'] = age

            # Derived Metrics
            income = record.get('totalIncome') or 0
            assets = record.get('totalAssets') or 0
            debt = record.get('totalDebt') or 0
            
            if income > 5000:
                # The survey asks for total annual investments (tax advantaged + taxable)
                investments = (record.get('invTaxAdvantaged') or 0) + (record.get('invTaxable') or 0)
                expenses = record.get('totalExpenses') or 0
                
                # If investments are provided and plausible (<= income), use them
                if 0 < investments <= income:
                    record['savingsRate'] = investments / income
                elif 0 < expenses < income:
                    # Fallback to income - expenses if that is positive and plausible
                    record['savingsRate'] = (income - expenses) / income
                else:
                    record['savingsRate'] = None
            else:
                record['savingsRate'] = None
            
            record['netWorth'] = assets - debt
            record['liquidity'] = (record.get('assetCash') or 0) + (record.get('assetBrokerage') or 0)
            
            # Filters
            if record.get('status') == 'COMPLETED' and record.get('currency') == 'United States Dollars (USD)':
                # Exclude extreme outliers or test data
                if record.get('netWorth') is not None and -1000000 < record['netWorth'] < 50000000:
                    processed_records.append(record)

    with open(OUTPUT_DATA_PATH, 'w') as f:
        json.dump(processed_records, f, indent=2)
    
    print(f"Processed {len(processed_records)} records.")

if __name__ == "__main__":
    process_data()
