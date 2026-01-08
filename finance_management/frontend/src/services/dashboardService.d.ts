declare module '../services/dashboardService' {
  interface DateFilter {
    startDate: string;
    endDate: string;
  }

  interface FinancialSummary {
    totalBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    savingsRate: number;
  }

  interface MonthlyData {
    name: string;
    income: number;
    expenses: number;
  }

  interface CategorySummary {
    name: string;
    value: number;
  }

  export function fetchSummary(filter: DateFilter): Promise<FinancialSummary>;
  export function fetchMonthlyData(filter: DateFilter): Promise<MonthlyData[]>;
  export function fetchCategoryBreakdown(filter: DateFilter): Promise<CategorySummary[]>;
} 