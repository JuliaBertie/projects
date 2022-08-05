// Security utilities for data validation and sanitization

import { ethers } from 'ethers';

/**
 * Sanitize user input to prevent XSS attacks
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/[<>]/g, '') // Remove < and >
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

/**
 * Validate and sanitize HTML content
 */
export function sanitizeHTML(html: string): string {
  if (typeof html !== 'string') return '';
  
  // Remove script tags and their content
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove event handlers from all tags
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
  
  // Remove javascript: protocols
  sanitized = sanitized.replace(/javascript:/gi, '');
  
  return sanitized;
}

/**
 * Validate Ethereum address
 */
export function isValidEthereumAddress(address: string): boolean {
  if (!address || typeof address !== 'string') return false;
  
  try {
    return ethers.utils.isAddress(address);
  } catch {
    return false;
  }
}

/**
 * Validate transaction hash
 */
export function isValidTransactionHash(hash: string): boolean {
  if (!hash || typeof hash !== 'string') return false;
  
  return /^0x[a-fA-F0-9]{64}$/.test(hash);
}

/**
 * Validate private key
 */
export function isValidPrivateKey(privateKey: string): boolean {
  if (!privateKey || typeof privateKey !== 'string') return false;
  
  try {
    new ethers.Wallet(privateKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generate secure random string
 */
export function generateSecureRandom(length: number = 32): string {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Hash sensitive data
 */
export function hashData(data: string): string {
  // In a real implementation, use a proper hashing library like bcrypt
  return btoa(data); // This is just for demonstration
}

/**
 * Validate email address
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate URL
 */
export function isValidURL(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if string contains only alphanumeric characters
 */
export function isAlphanumeric(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  
  return /^[a-zA-Z0-9]+$/.test(str);
}

/**
 * Check if string contains only letters and spaces
 */
export function isAlphaWithSpaces(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  
  return /^[a-zA-Z\s]+$/.test(str);
}

/**
 * Validate password strength
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  score: number;
  feedback: string[];
} {
  if (!password || typeof password !== 'string') {
    return {
      isValid: false,
      score: 0,
      feedback: ['Password is required'],
    };
  }
  
  const feedback: string[] = [];
  let score = 0;
  
  // Length check
  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('Password must be at least 8 characters long');
  }
  
  // Uppercase check
  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain at least one uppercase letter');
  }
  
  // Lowercase check
  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain at least one lowercase letter');
  }
  
  // Number check
  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain at least one number');
  }
  
  // Special character check
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain at least one special character');
  }
  
  return {
    isValid: score >= 4,
    score,
    feedback,
  };
}

/**
 * Rate limiting utility
 */
export class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private windowMs: number;
  private maxRequests: number;
  
  constructor(windowMs: number = 60000, maxRequests: number = 100) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }
  
  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    
    // Remove old requests outside the window
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    if (validRequests.length >= this.maxRequests) {
      return false;
    }
    
    // Add current request
    validRequests.push(now);
    this.requests.set(identifier, validRequests);
    
    return true;
  }
  
  getRemainingRequests(identifier: string): number {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    return Math.max(0, this.maxRequests - validRequests.length);
  }
  
  getResetTime(identifier: string): number {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    if (validRequests.length === 0) return 0;
    
    const oldestRequest = Math.min(...validRequests);
    return oldestRequest + this.windowMs;
  }
}

/**
 * CSRF protection
 */
export function generateCSRFToken(): string {
  return generateSecureRandom(32);
}

export function validateCSRFToken(token: string, sessionToken: string): boolean {
  if (!token || !sessionToken) return false;
  
  return token === sessionToken;
}

/**
 * Input validation for forms
 */
export function validateFormInput(
  value: any,
  rules: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    type?: 'string' | 'number' | 'email' | 'url' | 'ethereum-address';
  }
): { isValid: boolean; error?: string } {
  // Required check
  if (rules.required && (!value || value.toString().trim() === '')) {
    return { isValid: false, error: 'This field is required' };
  }
  
  if (!value) return { isValid: true };
  
  const stringValue = value.toString();
  
  // Type checks
  if (rules.type === 'email' && !isValidEmail(stringValue)) {
    return { isValid: false, error: 'Invalid email address' };
  }
  
  if (rules.type === 'url' && !isValidURL(stringValue)) {
    return { isValid: false, error: 'Invalid URL' };
  }
  
  if (rules.type === 'ethereum-address' && !isValidEthereumAddress(stringValue)) {
    return { isValid: false, error: 'Invalid Ethereum address' };
  }
  
  // Length checks
  if (rules.minLength && stringValue.length < rules.minLength) {
    return { isValid: false, error: `Minimum length is ${rules.minLength} characters` };
  }
  
  if (rules.maxLength && stringValue.length > rules.maxLength) {
    return { isValid: false, error: `Maximum length is ${rules.maxLength} characters` };
  }
  
  // Pattern check
  if (rules.pattern && !rules.pattern.test(stringValue)) {
    return { isValid: false, error: 'Invalid format' };
  }
  
  return { isValid: true };
}

/**
 * Secure storage for sensitive data
 */
export class SecureStorage {
  private static instance: SecureStorage;
  private encryptionKey: string;
  
  constructor() {
    this.encryptionKey = this.getOrCreateEncryptionKey();
  }
  
  static getInstance(): SecureStorage {
    if (!SecureStorage.instance) {
      SecureStorage.instance = new SecureStorage();
    }
    return SecureStorage.instance;
  }
  
  private getOrCreateEncryptionKey(): string {
    let key = localStorage.getItem('encryption_key');
    if (!key) {
      key = generateSecureRandom(32);
      localStorage.setItem('encryption_key', key);
    }
    return key;
  }
  
  setItem(key: string, value: string): void {
    try {
      const encrypted = this.encrypt(value);
      localStorage.setItem(key, encrypted);
    } catch (error) {
      console.error('Failed to store secure item:', error);
    }
  }
  
  getItem(key: string): string | null {
    try {
      const encrypted = localStorage.getItem(key);
      if (!encrypted) return null;
      
      return this.decrypt(encrypted);
    } catch (error) {
      console.error('Failed to retrieve secure item:', error);
      return null;
    }
  }
  
  removeItem(key: string): void {
    localStorage.removeItem(key);
  }
  
  private encrypt(value: string): string {
    // Simple XOR encryption for demonstration
    // In production, use a proper encryption library
    let encrypted = '';
    for (let i = 0; i < value.length; i++) {
      encrypted += String.fromCharCode(
        value.charCodeAt(i) ^ this.encryptionKey.charCodeAt(i % this.encryptionKey.length)
      );
    }
    return btoa(encrypted);
  }
  
  private decrypt(encrypted: string): string {
    try {
      const decoded = atob(encrypted);
      let decrypted = '';
      for (let i = 0; i < decoded.length; i++) {
        decrypted += String.fromCharCode(
          decoded.charCodeAt(i) ^ this.encryptionKey.charCodeAt(i % this.encryptionKey.length)
        );
      }
      return decrypted;
    } catch (error) {
      throw new Error('Failed to decrypt data');
    }
  }
}

// Export singleton instance
export const secureStorage = SecureStorage.getInstance();
