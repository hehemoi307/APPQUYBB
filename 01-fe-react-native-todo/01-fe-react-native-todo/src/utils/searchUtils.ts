/**
 * Utility functions for Vietnamese text search
 */

// Remove Vietnamese diacritics for search
export const removeDiacritics = (text: string): string => {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
};

// Vietnamese text search function
export const searchVietnamese = (searchText: string, targetText: string): boolean => {
  if (!searchText || !targetText) return true;
  
  const normalizedSearch = removeDiacritics(searchText.trim());
  const normalizedTarget = removeDiacritics(targetText);
  
  return normalizedTarget.includes(normalizedSearch);
};

// Search multiple fields with Vietnamese support
export const searchInFields = (searchText: string, fields: string[]): boolean => {
  if (!searchText) return true;
  
  return fields.some(field => searchVietnamese(searchText, field));
};

// Highlight matching text in Vietnamese
export const highlightVietnamese = (text: string, searchText: string): string => {
  if (!searchText || !text) return text;
  
  const normalizedSearch = removeDiacritics(searchText.trim());
  const normalizedText = removeDiacritics(text);
  
  const index = normalizedText.indexOf(normalizedSearch);
  if (index === -1) return text;
  
  // Find the actual position in original text
  let actualIndex = 0;
  let normalizedIndex = 0;
  
  while (normalizedIndex < index && actualIndex < text.length) {
    if (removeDiacritics(text[actualIndex]) === normalizedText[normalizedIndex]) {
      normalizedIndex++;
    }
    actualIndex++;
  }
  
  return text;
};

// Filter array with Vietnamese search
export const filterWithVietnameseSearch = <T>(
  items: T[],
  searchText: string,
  getSearchFields: (item: T) => string[]
): T[] => {
  if (!searchText) return items;
  
  return items.filter(item => {
    const fields = getSearchFields(item);
    return searchInFields(searchText, fields);
  });
};