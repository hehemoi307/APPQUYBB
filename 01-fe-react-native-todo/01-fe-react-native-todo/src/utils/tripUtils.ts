import { VALIDATION_RULES, EXPENSE_CATEGORIES } from './constants';

export const validateTrip = (data: {
  title: string;
  destination: string;
  budget: string;
  startDate: Date;
  endDate: Date;
}) => {
  const errors: string[] = [];

  if (!data.title.trim()) {
    errors.push('Vui lòng nhập tên chuyến đi');
  } else if (data.title.trim().length < VALIDATION_RULES.minTripNameLength) {
    errors.push(`Tên chuyến đi phải có ít nhất ${VALIDATION_RULES.minTripNameLength} ký tự`);
  } else if (data.title.trim().length > VALIDATION_RULES.maxTripNameLength) {
    errors.push(`Tên chuyến đi không được quá ${VALIDATION_RULES.maxTripNameLength} ký tự`);
  }

  if (!data.destination.trim()) {
    errors.push('Vui lòng nhập điểm đến');
  } else if (data.destination.trim().length < VALIDATION_RULES.minDestinationLength) {
    errors.push(`Điểm đến phải có ít nhất ${VALIDATION_RULES.minDestinationLength} ký tự`);
  } else if (data.destination.trim().length > VALIDATION_RULES.maxDestinationLength) {
    errors.push(`Điểm đến không được quá ${VALIDATION_RULES.maxDestinationLength} ký tự`);
  }

  if (!data.budget.trim()) {
    errors.push('Vui lòng nhập ngân sách');
  } else {
    const budgetNumber = Number(data.budget);
    if (isNaN(budgetNumber) || budgetNumber <= 0) {
      errors.push('Ngân sách phải là số dương');
    } else if (budgetNumber < VALIDATION_RULES.minBudget) {
      errors.push(`Ngân sách tối thiểu là ${formatCurrency(VALIDATION_RULES.minBudget)}`);
    }
  }

  if (data.startDate >= data.endDate) {
    errors.push('Ngày kết thúc phải sau ngày bắt đầu');
  }

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  if (data.startDate < now) {
    errors.push('Ngày bắt đầu không thể là ngày trong quá khứ');
  }

  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() + VALIDATION_RULES.maxFutureYears);
  if (data.startDate > maxDate) {
    errors.push(`Ngày bắt đầu không thể quá xa trong tương lai (tối đa ${VALIDATION_RULES.maxFutureYears} năm)`);
  }

  const diffTime = data.endDate.getTime() - data.startDate.getTime();
  const diffDays = diffTime / (1000 * 3600 * 24);
  if (diffDays > VALIDATION_RULES.maxTripDuration) {
    errors.push(`Thời gian chuyến đi không thể quá ${VALIDATION_RULES.maxTripDuration} ngày`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatDateRange = (startDate: Date, endDate: Date): string => {
  const start = formatDate(startDate);
  const end = formatDate(endDate);
  
  if (start === end) {
    return start;
  }
  
  return `${start} - ${end}`;
};

export const calculateDays = (startDate: Date, endDate: Date): number => {
  const diffTime = endDate.getTime() - startDate.getTime();
  return Math.ceil(diffTime / (1000 * 3600 * 24));
};

export const loadExpenseCategories = async () => {
  return EXPENSE_CATEGORIES;
};