// Currency Exchange service for travel budget management
// Uses real-time exchange rates and offline fallback

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
}

export interface ExchangeRate {
  from: string;
  to: string;
  rate: number;
  lastUpdated: Date;
  source: 'live' | 'cached' | 'offline';
}

export interface CurrencyConversion {
  amount: number;
  fromCurrency: Currency;
  toCurrency: Currency;
  convertedAmount: number;
  exchangeRate: number;
  fees?: number;
  total?: number;
}

export interface TravelBudget {
  totalBudget: number;
  currency: string;
  categories: BudgetCategory[];
  spent: number;
  remaining: number;
  dailyAverage: number;
}

export interface BudgetCategory {
  name: string;
  budgeted: number;
  spent: number;
  percentage: number;
}

export class CurrencyExchangeService {
  private static readonly API_KEY = 'your-exchange-api-key'; // Replace with actual API key
  private static readonly BASE_URL = 'https://v6.exchangerate-api.com/v6';
  
  // Popular currencies for travelers
  private static readonly currencies: Currency[] = [
    { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', flag: '🇻🇳' },
    { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸' },
    { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺' },
    { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵' },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flag: '🇨🇳' },
    { code: 'KRW', name: 'South Korean Won', symbol: '₩', flag: '🇰🇷' },
    { code: 'THB', name: 'Thai Baht', symbol: '฿', flag: '🇹🇭' },
    { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flag: '🇸🇬' },
    { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', flag: '🇲🇾' },
    { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', flag: '🇮🇩' },
    { code: 'PHP', name: 'Philippine Peso', symbol: '₱', flag: '🇵🇭' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: '🇦🇺' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', flag: '🇨🇦' },
    { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', flag: '🇨🇭' }
  ];

  // Offline exchange rates (fallback data)
  private static readonly offlineRates: { [key: string]: number } = {
    'USD_VND': 24350,
    'EUR_VND': 26500,
    'GBP_VND': 30800,
    'JPY_VND': 164,
    'CNY_VND': 3350,
    'KRW_VND': 18.2,
    'THB_VND': 665,
    'SGD_VND': 18100,
    'MYR_VND': 5450,
    'IDR_VND': 1.62,
    'PHP_VND': 425,
    'INR_VND': 291,
    'AUD_VND': 16200,
    'CAD_VND': 17800,
    'CHF_VND': 27200
  };

  static getAllCurrencies(): Currency[] {
    return this.currencies;
  }

  static getCurrency(code: string): Currency | null {
    return this.currencies.find(currency => currency.code === code) || null;
  }

  static async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate> {
    try {
      // Try to get live rates first
      const liveRate = await this.getLiveExchangeRate(fromCurrency, toCurrency);
      if (liveRate) {
        return liveRate;
      }

      // Fall back to offline rates
      return this.getOfflineExchangeRate(fromCurrency, toCurrency);
    } catch (error) {
      console.error('Error getting exchange rate:', error);
      return this.getOfflineExchangeRate(fromCurrency, toCurrency);
    }
  }

  private static async getLiveExchangeRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate | null> {
    try {
      // Mock live API call - replace with real API
      // const response = await fetch(`${this.BASE_URL}/${this.API_KEY}/pair/${fromCurrency}/${toCurrency}`);
      
      // For demo, return mock data
      const mockRate = this.getMockLiveRate(fromCurrency, toCurrency);
      
      if (mockRate) {
        return {
          from: fromCurrency,
          to: toCurrency,
          rate: mockRate,
          lastUpdated: new Date(),
          source: 'live'
        };
      }

      return null;
    } catch (error) {
      console.error('Error fetching live exchange rate:', error);
      return null;
    }
  }

  private static getMockLiveRate(fromCurrency: string, toCurrency: string): number | null {
    // Mock current rates with small variations
    const rateKey = `${fromCurrency}_${toCurrency}`;
    const baseRate = this.offlineRates[rateKey];
    
    if (baseRate) {
      // Add random variation of ±2%
      const variation = (Math.random() - 0.5) * 0.04;
      return baseRate * (1 + variation);
    }

    // Try reverse rate
    const reverseKey = `${toCurrency}_${fromCurrency}`;
    const reverseRate = this.offlineRates[reverseKey];
    
    if (reverseRate) {
      const variation = (Math.random() - 0.5) * 0.04;
      return (1 / reverseRate) * (1 + variation);
    }

    return null;
  }

  private static getOfflineExchangeRate(fromCurrency: string, toCurrency: string): ExchangeRate {
    const rateKey = `${fromCurrency}_${toCurrency}`;
    let rate = this.offlineRates[rateKey];

    if (!rate) {
      // Try reverse rate
      const reverseKey = `${toCurrency}_${fromCurrency}`;
      const reverseRate = this.offlineRates[reverseKey];
      if (reverseRate) {
        rate = 1 / reverseRate;
      } else {
        // Default to 1 if no rate found
        rate = 1;
      }
    }

    return {
      from: fromCurrency,
      to: toCurrency,
      rate,
      lastUpdated: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
      source: 'offline'
    };
  }

  static async convertCurrency(
    amount: number,
    fromCurrency: string,
    toCurrency: string,
    includeFees: boolean = false
  ): Promise<CurrencyConversion> {
    const exchangeRate = await this.getExchangeRate(fromCurrency, toCurrency);
    const fromCurrencyInfo = this.getCurrency(fromCurrency);
    const toCurrencyInfo = this.getCurrency(toCurrency);

    if (!fromCurrencyInfo || !toCurrencyInfo) {
      throw new Error('Unsupported currency');
    }

    const convertedAmount = amount * exchangeRate.rate;
    
    let fees = 0;
    let total = convertedAmount;

    if (includeFees) {
      // Typical exchange fees: 2-5%
      fees = convertedAmount * 0.03; // 3% fee
      total = convertedAmount + fees;
    }

    return {
      amount,
      fromCurrency: fromCurrencyInfo,
      toCurrency: toCurrencyInfo,
      convertedAmount,
      exchangeRate: exchangeRate.rate,
      fees: includeFees ? fees : undefined,
      total: includeFees ? total : undefined
    };
  }

  static formatCurrency(amount: number, currencyCode: string): string {
    const currency = this.getCurrency(currencyCode);
    if (!currency) {
      return amount.toLocaleString();
    }

    // Special formatting for different currencies
    switch (currencyCode) {
      case 'VND':
        return `${currency.symbol}${Math.round(amount).toLocaleString('vi-VN')}`;
      case 'JPY':
      case 'KRW':
        return `${currency.symbol}${Math.round(amount).toLocaleString()}`;
      case 'IDR':
        return `${currency.symbol}${Math.round(amount).toLocaleString('id-ID')}`;
      default:
        return `${currency.symbol}${amount.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}`;
    }
  }

  static async getMultipleRates(baseCurrency: string, targetCurrencies: string[]): Promise<ExchangeRate[]> {
    const rates: ExchangeRate[] = [];

    for (const targetCurrency of targetCurrencies) {
      if (baseCurrency !== targetCurrency) {
        const rate = await this.getExchangeRate(baseCurrency, targetCurrency);
        rates.push(rate);
      }
    }

    return rates;
  }

  // Travel Budget Management
  static calculateTravelBudget(
    totalBudget: number,
    currency: string,
    tripDuration: number,
    categories: { name: string; percentage: number }[]
  ): TravelBudget {
    const budgetCategories: BudgetCategory[] = categories.map(category => ({
      name: category.name,
      budgeted: totalBudget * (category.percentage / 100),
      spent: 0,
      percentage: category.percentage
    }));

    return {
      totalBudget,
      currency,
      categories: budgetCategories,
      spent: 0,
      remaining: totalBudget,
      dailyAverage: totalBudget / tripDuration
    };
  }

  static getDefaultBudgetCategories(): { name: string; percentage: number }[] {
    return [
      { name: 'Accommodation', percentage: 35 },
      { name: 'Food & Drinks', percentage: 25 },
      { name: 'Transportation', percentage: 15 },
      { name: 'Activities', percentage: 15 },
      { name: 'Shopping', percentage: 7 },
      { name: 'Emergency', percentage: 3 }
    ];
  }

  static addExpense(
    budget: TravelBudget,
    categoryName: string,
    amount: number
  ): TravelBudget {
    const updatedCategories = budget.categories.map(category => {
      if (category.name === categoryName) {
        return {
          ...category,
          spent: category.spent + amount
        };
      }
      return category;
    });

    const totalSpent = updatedCategories.reduce((sum, category) => sum + category.spent, 0);

    return {
      ...budget,
      categories: updatedCategories,
      spent: totalSpent,
      remaining: budget.totalBudget - totalSpent,
      dailyAverage: budget.dailyAverage // This could be recalculated based on remaining days
    };
  }

  // Currency Tips for Travelers
  static getCurrencyTips(destinationCurrency: string): string[] {
    const tips: string[] = [
      'Compare exchange rates from different sources before exchanging money',
      'Avoid exchanging money at airports as they usually have poor rates',
      'Use ATMs for better exchange rates, but check for foreign transaction fees',
      'Keep some cash for places that don\'t accept cards'
    ];

    // Add currency-specific tips
    switch (destinationCurrency) {
      case 'VND':
        tips.push('Many places in Vietnam prefer cash payments');
        tips.push('Small denomination notes are useful for street food and taxis');
        break;
      case 'JPY':
        tips.push('Japan is still largely a cash-based society');
        tips.push('IC cards like Suica are useful for transportation');
        break;
      case 'EUR':
        tips.push('Most places accept cards, but small cafes might prefer cash');
        break;
      case 'THB':
        tips.push('Have small bills ready for tuk-tuks and street vendors');
        break;
    }

    return tips;
  }

  static getPopularCurrenciesForRegion(region: string): Currency[] {
    const regionCurrencies: { [key: string]: string[] } = {
      'southeast-asia': ['VND', 'THB', 'SGD', 'MYR', 'IDR', 'PHP'],
      'east-asia': ['JPY', 'CNY', 'KRW'],
      'europe': ['EUR', 'GBP', 'CHF'],
      'north-america': ['USD', 'CAD'],
      'oceania': ['AUD'],
      'south-asia': ['INR']
    };

    const currencyCodes = regionCurrencies[region] || ['USD'];
    return currencyCodes.map(code => this.getCurrency(code)).filter(Boolean) as Currency[];
  }
}

export default CurrencyExchangeService;