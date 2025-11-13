// Expense tracking service for comprehensive trip budget management

export interface Expense {
  id: string;
  tripId: string;
  category: ExpenseCategory;
  amount: number;
  currency: string;
  description: string;
  date: Date;
  location?: string;
  paymentMethod: PaymentMethod;
  receipt?: string; // base64 image or file path
  tags: string[];
  isSharedExpense?: boolean;
  sharedWith?: string[]; // user IDs
  splitType?: 'equal' | 'custom';
  splits?: ExpenseSplit[];
  exchangeRate?: number; // if different from trip currency
  originalAmount?: number; // original amount in local currency
}

export interface ExpenseSplit {
  userId: string;
  amount: number;
  percentage: number;
}

export type ExpenseCategory = 
  | 'accommodation'
  | 'food'
  | 'transportation'
  | 'activities'
  | 'shopping'
  | 'health'
  | 'communication'
  | 'emergency'
  | 'other';

export type PaymentMethod = 
  | 'cash'
  | 'credit_card'
  | 'debit_card'
  | 'mobile_payment'
  | 'bank_transfer'
  | 'traveler_check';

export interface BudgetAlert {
  id: string;
  tripId: string;
  type: 'category_limit' | 'daily_limit' | 'total_limit';
  category?: ExpenseCategory;
  threshold: number; // percentage (e.g., 80 for 80%)
  isActive: boolean;
  triggered: boolean;
}

export interface ExpenseReport {
  totalExpenses: number;
  currency: string;
  categoryBreakdown: CategoryExpense[];
  dailyExpenses: DailyExpense[];
  paymentMethodBreakdown: PaymentMethodExpense[];
  topExpenses: Expense[];
  budgetComparison: BudgetComparison;
  savingsOpportunities: string[];
}

export interface CategoryExpense {
  category: ExpenseCategory;
  amount: number;
  count: number;
  percentage: number;
  budgetedAmount?: number;
  remaining?: number;
}

export interface DailyExpense {
  date: string;
  amount: number;
  count: number;
}

export interface PaymentMethodExpense {
  method: PaymentMethod;
  amount: number;
  percentage: number;
}

export interface BudgetComparison {
  budgetedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  isOverBudget: boolean;
  overBudgetAmount?: number;
  dailyAverageSpent: number;
  dailyBudgetRemaining: number;
}

export class ExpenseTrackingService {
  private static expenses: Expense[] = [];
  private static budgetAlerts: BudgetAlert[] = [];

  // Expense Management
  static addExpense(expense: Omit<Expense, 'id'>): Expense {
    const newExpense: Expense = {
      ...expense,
      id: `expense_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    this.expenses.push(newExpense);
    
    // Check budget alerts after adding expense
    this.checkBudgetAlerts(expense.tripId);
    
    return newExpense;
  }

  static updateExpense(expenseId: string, updates: Partial<Expense>): boolean {
    const index = this.expenses.findIndex(e => e.id === expenseId);
    if (index === -1) return false;

    this.expenses[index] = { ...this.expenses[index], ...updates };
    
    // Check budget alerts after update
    this.checkBudgetAlerts(this.expenses[index].tripId);
    
    return true;
  }

  static deleteExpense(expenseId: string): boolean {
    const index = this.expenses.findIndex(e => e.id === expenseId);
    if (index === -1) return false;

    const tripId = this.expenses[index].tripId;
    this.expenses.splice(index, 1);
    
    // Check budget alerts after deletion
    this.checkBudgetAlerts(tripId);
    
    return true;
  }

  static getExpensesByTrip(tripId: string): Expense[] {
    return this.expenses.filter(e => e.tripId === tripId);
  }

  static getExpensesByCategory(tripId: string, category: ExpenseCategory): Expense[] {
    return this.expenses.filter(e => e.tripId === tripId && e.category === category);
  }

  static getExpensesByDateRange(tripId: string, startDate: Date, endDate: Date): Expense[] {
    return this.expenses.filter(e => 
      e.tripId === tripId && 
      e.date >= startDate && 
      e.date <= endDate
    );
  }

  // Budget Alerts
  static addBudgetAlert(alert: Omit<BudgetAlert, 'id'>): BudgetAlert {
    const newAlert: BudgetAlert = {
      ...alert,
      id: `alert_${Date.now()}`,
    };

    this.budgetAlerts.push(newAlert);
    return newAlert;
  }

  static getBudgetAlerts(tripId: string): BudgetAlert[] {
    return this.budgetAlerts.filter(a => a.tripId === tripId);
  }

  private static checkBudgetAlerts(tripId: string): BudgetAlert[] {
    const alerts = this.getBudgetAlerts(tripId).filter(a => a.isActive);
    const triggeredAlerts: BudgetAlert[] = [];

    for (const alert of alerts) {
      const isTriggered = this.evaluateAlert(alert);
      if (isTriggered && !alert.triggered) {
        alert.triggered = true;
        triggeredAlerts.push(alert);
      }
    }

    return triggeredAlerts;
  }

  private static evaluateAlert(alert: BudgetAlert): boolean {
    const expenses = this.getExpensesByTrip(alert.tripId);
    
    switch (alert.type) {
      case 'total_limit':
        const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
        // This would need the trip budget to compare against
        return false; // Placeholder
      
      case 'category_limit':
        if (!alert.category) return false;
        const categorySpent = expenses
          .filter(e => e.category === alert.category)
          .reduce((sum, e) => sum + e.amount, 0);
        // This would need the category budget to compare against
        return false; // Placeholder
      
      case 'daily_limit':
        const today = new Date().toDateString();
        const todaySpent = expenses
          .filter(e => e.date.toDateString() === today)
          .reduce((sum, e) => sum + e.amount, 0);
        // This would need the daily budget to compare against
        return false; // Placeholder
      
      default:
        return false;
    }
  }

  // Reporting and Analytics
  static generateExpenseReport(
    tripId: string,
    tripBudget: number,
    tripCurrency: string,
    tripStartDate: Date,
    tripEndDate: Date
  ): ExpenseReport {
    const expenses = this.getExpensesByTrip(tripId);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    // Category breakdown
    const categoryMap = new Map<ExpenseCategory, number>();
    const categoryCount = new Map<ExpenseCategory, number>();
    
    expenses.forEach(expense => {
      const current = categoryMap.get(expense.category) || 0;
      const count = categoryCount.get(expense.category) || 0;
      categoryMap.set(expense.category, current + expense.amount);
      categoryCount.set(expense.category, count + 1);
    });

    const categoryBreakdown: CategoryExpense[] = Array.from(categoryMap.entries()).map(([category, amount]) => ({
      category,
      amount,
      count: categoryCount.get(category) || 0,
      percentage: (amount / totalExpenses) * 100,
    }));

    // Daily expenses
    const dailyMap = new Map<string, { amount: number; count: number }>();
    expenses.forEach(expense => {
      const dateKey = expense.date.toISOString().split('T')[0];
      const current = dailyMap.get(dateKey) || { amount: 0, count: 0 };
      dailyMap.set(dateKey, {
        amount: current.amount + expense.amount,
        count: current.count + 1,
      });
    });

    const dailyExpenses: DailyExpense[] = Array.from(dailyMap.entries()).map(([date, data]) => ({
      date,
      amount: data.amount,
      count: data.count,
    }));

    // Payment method breakdown
    const paymentMap = new Map<PaymentMethod, number>();
    expenses.forEach(expense => {
      const current = paymentMap.get(expense.paymentMethod) || 0;
      paymentMap.set(expense.paymentMethod, current + expense.amount);
    });

    const paymentMethodBreakdown: PaymentMethodExpense[] = Array.from(paymentMap.entries()).map(([method, amount]) => ({
      method,
      amount,
      percentage: (amount / totalExpenses) * 100,
    }));

    // Top expenses
    const topExpenses = expenses
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10);

    // Budget comparison
    const tripDays = Math.ceil((tripEndDate.getTime() - tripStartDate.getTime()) / (1000 * 60 * 60 * 24));
    const dailyAverageSpent = totalExpenses / Math.max(1, expenses.length > 0 ? tripDays : 1);
    const budgetComparison: BudgetComparison = {
      budgetedAmount: tripBudget,
      spentAmount: totalExpenses,
      remainingAmount: tripBudget - totalExpenses,
      isOverBudget: totalExpenses > tripBudget,
      overBudgetAmount: totalExpenses > tripBudget ? totalExpenses - tripBudget : undefined,
      dailyAverageSpent,
      dailyBudgetRemaining: (tripBudget - totalExpenses) / Math.max(1, tripDays),
    };

    // Savings opportunities
    const savingsOpportunities = this.generateSavingsOpportunities(categoryBreakdown, budgetComparison);

    return {
      totalExpenses,
      currency: tripCurrency,
      categoryBreakdown,
      dailyExpenses,
      paymentMethodBreakdown,
      topExpenses,
      budgetComparison,
      savingsOpportunities,
    };
  }

  private static generateSavingsOpportunities(
    categoryBreakdown: CategoryExpense[], 
    budgetComparison: BudgetComparison
  ): string[] {
    const opportunities: string[] = [];

    // Find categories with highest spending
    const sortedCategories = categoryBreakdown.sort((a, b) => b.amount - a.amount);
    
    if (sortedCategories.length > 0) {
      const topCategory = sortedCategories[0];
      if (topCategory.percentage > 40) {
        opportunities.push(`Hạn chế chi tiêu cho ${this.getCategoryName(topCategory.category)} (${topCategory.percentage.toFixed(1)}% tổng budget)`);
      }
    }

    // Daily spending analysis
    if (budgetComparison.dailyAverageSpent > budgetComparison.dailyBudgetRemaining) {
      opportunities.push('Giảm chi tiêu hàng ngày để đảm bảo budget cho những ngày còn lại');
    }

    // Food category specific tips
    const foodCategory = categoryBreakdown.find(c => c.category === 'food');
    if (foodCategory && foodCategory.percentage > 35) {
      opportunities.push('Thử ăn tại quán địa phương thay vì nhà hàng du lịch để tiết kiệm');
    }

    // Transportation tips
    const transportCategory = categoryBreakdown.find(c => c.category === 'transportation');
    if (transportCategory && transportCategory.percentage > 25) {
      opportunities.push('Sử dụng phương tiện công cộng hoặc đi bộ để giảm chi phí di chuyển');
    }

    return opportunities;
  }

  static getCategoryName(category: ExpenseCategory): string {
    const categoryNames: { [key in ExpenseCategory]: string } = {
      accommodation: 'Lưu trú',
      food: 'Ăn uống',
      transportation: 'Di chuyển',
      activities: 'Hoạt động',
      shopping: 'Mua sắm',
      health: 'Sức khỏe',
      communication: 'Liên lạc',
      emergency: 'Khẩn cấp',
      other: 'Khác',
    };
    return categoryNames[category];
  }

  static getPaymentMethodName(method: PaymentMethod): string {
    const methodNames: { [key in PaymentMethod]: string } = {
      cash: 'Tiền mặt',
      credit_card: 'Thẻ tín dụng',
      debit_card: 'Thẻ ghi nợ',
      mobile_payment: 'Ví điện tử',
      bank_transfer: 'Chuyển khoản',
      traveler_check: 'Séc du lịch',
    };
    return methodNames[method];
  }

  // Export functionality
  static exportExpensesToCSV(tripId: string): string {
    const expenses = this.getExpensesByTrip(tripId);
    
    const headers = ['Ngày', 'Danh mục', 'Mô tả', 'Số tiền', 'Tiền tệ', 'Phương thức thanh toán', 'Địa điểm'];
    const rows = expenses.map(expense => [
      expense.date.toISOString().split('T')[0],
      this.getCategoryName(expense.category),
      expense.description,
      expense.amount.toString(),
      expense.currency,
      this.getPaymentMethodName(expense.paymentMethod),
      expense.location || '',
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    return csvContent;
  }

  static exportExpensesToJSON(tripId: string): string {
    const expenses = this.getExpensesByTrip(tripId);
    return JSON.stringify(expenses, null, 2);
  }

  // Quick expense templates for common scenarios
  static getExpenseTemplates(): Array<Omit<Expense, 'id' | 'tripId' | 'date' | 'amount'>> {
    return [
      {
        category: 'food',
        description: 'Bữa sáng',
        currency: 'VND',
        paymentMethod: 'cash',
        tags: ['breakfast'],
      },
      {
        category: 'transportation',
        description: 'Taxi',
        currency: 'VND',
        paymentMethod: 'cash',
        tags: ['taxi', 'transport'],
      },
      {
        category: 'activities',
        description: 'Vé tham quan',
        currency: 'VND',
        paymentMethod: 'cash',
        tags: ['ticket', 'sightseeing'],
      },
      {
        category: 'accommodation',
        description: 'Khách sạn',
        currency: 'VND',
        paymentMethod: 'credit_card',
        tags: ['hotel', 'accommodation'],
      },
      {
        category: 'shopping',
        description: 'Quà lưu niệm',
        currency: 'VND',
        paymentMethod: 'cash',
        tags: ['souvenir', 'shopping'],
      }
    ];
  }
}

export default ExpenseTrackingService;