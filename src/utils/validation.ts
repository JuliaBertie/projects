// Validation utilities for form inputs and data

/**
 * Email validation
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Ethereum address validation
 */
export function isValidEthereumAddress(address: string): boolean {
  const addressRegex = /^0x[a-fA-F0-9]{40}$/;
  return addressRegex.test(address);
}

/**
 * URL validation
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Number validation with range
 */
export function isValidNumber(
  value: string | number,
  min?: number,
  max?: number
): boolean {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(num)) return false;
  if (min !== undefined && num < min) return false;
  if (max !== undefined && num > max) return false;
  
  return true;
}

/**
 * Required field validation
 */
export function isRequired(value: any): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/**
 * Minimum length validation
 */
export function hasMinLength(value: string, minLength: number): boolean {
  return value.length >= minLength;
}

/**
 * Maximum length validation
 */
export function hasMaxLength(value: string, maxLength: number): boolean {
  return value.length <= maxLength;
}

/**
 * Password strength validation
 */
export function isStrongPassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Token amount validation
 */
export function isValidTokenAmount(
  amount: string,
  decimals: number = 18,
  maxSupply?: string
): { isValid: boolean; error?: string } {
  if (!amount || amount.trim() === '') {
    return { isValid: false, error: 'Amount is required' };
  }
  
  const num = parseFloat(amount);
  if (isNaN(num)) {
    return { isValid: false, error: 'Invalid number format' };
  }
  
  if (num <= 0) {
    return { isValid: false, error: 'Amount must be greater than 0' };
  }
  
  // Check for too many decimal places
  const decimalPlaces = amount.split('.')[1]?.length || 0;
  if (decimalPlaces > decimals) {
    return { isValid: false, error: `Maximum ${decimals} decimal places allowed` };
  }
  
  // Check against max supply if provided
  if (maxSupply) {
    const maxSupplyNum = parseFloat(maxSupply);
    if (num > maxSupplyNum) {
      return { isValid: false, error: 'Amount exceeds maximum supply' };
    }
  }
  
  return { isValid: true };
}

/**
 * Project name validation
 */
export function isValidProjectName(name: string): { isValid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { isValid: false, error: 'Project name is required' };
  }
  
  if (name.length < 3) {
    return { isValid: false, error: 'Project name must be at least 3 characters' };
  }
  
  if (name.length > 50) {
    return { isValid: false, error: 'Project name must be less than 50 characters' };
  }
  
  if (!/^[a-zA-Z0-9\s\-_]+$/.test(name)) {
    return { isValid: false, error: 'Project name contains invalid characters' };
  }
  
  return { isValid: true };
}

/**
 * Project symbol validation
 */
export function isValidProjectSymbol(symbol: string): { isValid: boolean; error?: string } {
  if (!symbol || symbol.trim().length === 0) {
    return { isValid: false, error: 'Project symbol is required' };
  }
  
  if (symbol.length < 2) {
    return { isValid: false, error: 'Project symbol must be at least 2 characters' };
  }
  
  if (symbol.length > 10) {
    return { isValid: false, error: 'Project symbol must be less than 10 characters' };
  }
  
  if (!/^[A-Z0-9]+$/.test(symbol)) {
    return { isValid: false, error: 'Project symbol must contain only uppercase letters and numbers' };
  }
  
  return { isValid: true };
}

/**
 * Whitelist address validation
 */
export function isValidWhitelistAddresses(addresses: string[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (addresses.length === 0) {
    errors.push('At least one address is required');
    return { isValid: false, errors };
  }
  
  if (addresses.length > 1000) {
    errors.push('Maximum 1000 addresses allowed');
  }
  
  const uniqueAddresses = new Set();
  addresses.forEach((address, index) => {
    if (!isValidEthereumAddress(address)) {
      errors.push(`Invalid address at line ${index + 1}: ${address}`);
    }
    
    if (uniqueAddresses.has(address.toLowerCase())) {
      errors.push(`Duplicate address at line ${index + 1}: ${address}`);
    }
    
    uniqueAddresses.add(address.toLowerCase());
  });
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Form validation helper
 */
export function validateForm<T extends Record<string, any>>(
  data: T,
  rules: Partial<Record<keyof T, ValidationRule[]>>
): ValidationResult<T> {
  const errors: Partial<Record<keyof T, string[]>> = {};
  let isValid = true;
  
  Object.keys(rules).forEach((field) => {
    const fieldRules = rules[field as keyof T];
    if (!fieldRules) return;
    
    const fieldErrors: string[] = [];
    const value = data[field as keyof T];
    
    fieldRules.forEach((rule) => {
      const result = rule.validator(value);
      if (!result.isValid) {
        fieldErrors.push(result.error || 'Invalid value');
        isValid = false;
      }
    });
    
    if (fieldErrors.length > 0) {
      errors[field as keyof T] = fieldErrors;
    }
  });
  
  return { isValid, errors };
}

/**
 * Validation rule interface
 */
export interface ValidationRule {
  validator: (value: any) => { isValid: boolean; error?: string };
}

/**
 * Validation result interface
 */
export interface ValidationResult<T> {
  isValid: boolean;
  errors: Partial<Record<keyof T, string[]>>;
}

/**
 * Common validation rules
 */
export const commonRules = {
  required: (message = 'This field is required'): ValidationRule => ({
    validator: (value) => ({
      isValid: isRequired(value),
      error: message,
    }),
  }),
  
  email: (message = 'Invalid email address'): ValidationRule => ({
    validator: (value) => ({
      isValid: isValidEmail(value),
      error: message,
    }),
  }),
  
  ethereumAddress: (message = 'Invalid Ethereum address'): ValidationRule => ({
    validator: (value) => ({
      isValid: isValidEthereumAddress(value),
      error: message,
    }),
  }),
  
  url: (message = 'Invalid URL'): ValidationRule => ({
    validator: (value) => ({
      isValid: isValidUrl(value),
      error: message,
    }),
  }),
  
  minLength: (min: number, message?: string): ValidationRule => ({
    validator: (value) => ({
      isValid: hasMinLength(value, min),
      error: message || `Minimum length is ${min} characters`,
    }),
  }),
  
  maxLength: (max: number, message?: string): ValidationRule => ({
    validator: (value) => ({
      isValid: hasMaxLength(value, max),
      error: message || `Maximum length is ${max} characters`,
    }),
  }),
  
  number: (min?: number, max?: number, message?: string): ValidationRule => ({
    validator: (value) => {
      const result = isValidNumber(value, min, max);
      return {
        isValid: result,
        error: result ? undefined : message || 'Invalid number',
      };
    },
  }),
};
