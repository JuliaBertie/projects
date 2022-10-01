import {
  isValidEmail,
  isValidEthereumAddress,
  isValidUrl,
  isValidNumber,
  isRequired,
  hasMinLength,
  hasMaxLength,
  isStrongPassword,
  isValidTokenAmount,
  isValidProjectName,
  isValidProjectSymbol,
  isValidWhitelistAddresses,
  validateForm,
  commonRules,
} from '@/utils/validation';

describe('Validation Utilities', () => {
  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
      expect(isValidEmail('user+tag@example.org')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });

  describe('isValidEthereumAddress', () => {
    it('should validate correct Ethereum addresses', () => {
      expect(isValidEthereumAddress('0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6')).toBe(true);
      expect(isValidEthereumAddress('0x0000000000000000000000000000000000000000')).toBe(true);
    });

    it('should reject invalid Ethereum addresses', () => {
      expect(isValidEthereumAddress('0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b')).toBe(false);
      expect(isValidEthereumAddress('742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6')).toBe(false);
      expect(isValidEthereumAddress('0xGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG')).toBe(false);
      expect(isValidEthereumAddress('')).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    it('should validate correct URLs', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://localhost:3000')).toBe(true);
      expect(isValidUrl('https://subdomain.example.com/path')).toBe(true);
    });

    it('should reject invalid URLs', () => {
      expect(isValidUrl('not-a-url')).toBe(false);
      expect(isValidUrl('ftp://example.com')).toBe(false);
      expect(isValidUrl('')).toBe(false);
    });
  });

  describe('isValidNumber', () => {
    it('should validate numbers within range', () => {
      expect(isValidNumber(5, 0, 10)).toBe(true);
      expect(isValidNumber('5', 0, 10)).toBe(true);
      expect(isValidNumber(0, 0, 10)).toBe(true);
      expect(isValidNumber(10, 0, 10)).toBe(true);
    });

    it('should reject numbers outside range', () => {
      expect(isValidNumber(15, 0, 10)).toBe(false);
      expect(isValidNumber(-1, 0, 10)).toBe(false);
      expect(isValidNumber('abc', 0, 10)).toBe(false);
    });

    it('should validate numbers without range', () => {
      expect(isValidNumber(5)).toBe(true);
      expect(isValidNumber('5')).toBe(true);
      expect(isValidNumber('abc')).toBe(false);
    });
  });

  describe('isRequired', () => {
    it('should validate required values', () => {
      expect(isRequired('text')).toBe(true);
      expect(isRequired(0)).toBe(true);
      expect(isRequired(false)).toBe(true);
      expect(isRequired([])).toBe(false);
      expect(isRequired([1, 2, 3])).toBe(true);
    });

    it('should reject empty values', () => {
      expect(isRequired('')).toBe(false);
      expect(isRequired(null)).toBe(false);
      expect(isRequired(undefined)).toBe(false);
    });
  });

  describe('hasMinLength', () => {
    it('should validate minimum length', () => {
      expect(hasMinLength('hello', 3)).toBe(true);
      expect(hasMinLength('hello', 5)).toBe(true);
      expect(hasMinLength('hi', 3)).toBe(false);
    });
  });

  describe('hasMaxLength', () => {
    it('should validate maximum length', () => {
      expect(hasMaxLength('hello', 10)).toBe(true);
      expect(hasMaxLength('hello', 5)).toBe(true);
      expect(hasMaxLength('hello world', 5)).toBe(false);
    });
  });

  describe('isStrongPassword', () => {
    it('should validate strong passwords', () => {
      const result = isStrongPassword('Password123!');
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject weak passwords', () => {
      const result = isStrongPassword('weak');
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('isValidTokenAmount', () => {
    it('should validate token amounts', () => {
      expect(isValidTokenAmount('100', 18).isValid).toBe(true);
      expect(isValidTokenAmount('0.001', 18).isValid).toBe(true);
      expect(isValidTokenAmount('100.123456789012345678', 18).isValid).toBe(true);
    });

    it('should reject invalid token amounts', () => {
      expect(isValidTokenAmount('', 18).isValid).toBe(false);
      expect(isValidTokenAmount('abc', 18).isValid).toBe(false);
      expect(isValidTokenAmount('-100', 18).isValid).toBe(false);
      expect(isValidTokenAmount('100.1234567890123456789', 18).isValid).toBe(false);
    });

    it('should respect max supply', () => {
      expect(isValidTokenAmount('100', 18, '50').isValid).toBe(false);
      expect(isValidTokenAmount('50', 18, '100').isValid).toBe(true);
    });
  });

  describe('isValidProjectName', () => {
    it('should validate project names', () => {
      expect(isValidProjectName('My Project').isValid).toBe(true);
      expect(isValidProjectName('Project-123').isValid).toBe(true);
      expect(isValidProjectName('Project_Test').isValid).toBe(true);
    });

    it('should reject invalid project names', () => {
      expect(isValidProjectName('').isValid).toBe(false);
      expect(isValidProjectName('AB').isValid).toBe(false);
      expect(isValidProjectName('A'.repeat(51)).isValid).toBe(false);
      expect(isValidProjectName('Project@#$').isValid).toBe(false);
    });
  });

  describe('isValidProjectSymbol', () => {
    it('should validate project symbols', () => {
      expect(isValidProjectSymbol('TOKEN').isValid).toBe(true);
      expect(isValidProjectSymbol('T123').isValid).toBe(true);
      expect(isValidProjectSymbol('ABC123').isValid).toBe(true);
    });

    it('should reject invalid project symbols', () => {
      expect(isValidProjectSymbol('').isValid).toBe(false);
      expect(isValidProjectSymbol('T').isValid).toBe(false);
      expect(isValidProjectSymbol('A'.repeat(11)).isValid).toBe(false);
      expect(isValidProjectSymbol('token').isValid).toBe(false);
      expect(isValidProjectSymbol('TOK-EN').isValid).toBe(false);
    });
  });

  describe('isValidWhitelistAddresses', () => {
    it('should validate whitelist addresses', () => {
      const addresses = [
        '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        '0x0000000000000000000000000000000000000000',
      ];
      const result = isValidWhitelistAddresses(addresses);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject invalid addresses', () => {
      const addresses = [
        '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b',
        'invalid-address',
      ];
      const result = isValidWhitelistAddresses(addresses);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject duplicate addresses', () => {
      const addresses = [
        '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
      ];
      const result = isValidWhitelistAddresses(addresses);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(error => error.includes('Duplicate'))).toBe(true);
    });

    it('should reject too many addresses', () => {
      const addresses = Array(1001).fill('0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6');
      const result = isValidWhitelistAddresses(addresses);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(error => error.includes('Maximum 1000'))).toBe(true);
    });
  });

  describe('validateForm', () => {
    it('should validate form data', () => {
      const data = {
        email: 'test@example.com',
        name: 'Test User',
        age: 25,
      };

      const rules = {
        email: [commonRules.required(), commonRules.email()],
        name: [commonRules.required(), commonRules.minLength(3)],
        age: [commonRules.required(), commonRules.number(0, 120)],
      };

      const result = validateForm(data, rules);
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    it('should return validation errors', () => {
      const data = {
        email: 'invalid-email',
        name: '',
        age: -5,
      };

      const rules = {
        email: [commonRules.required(), commonRules.email()],
        name: [commonRules.required(), commonRules.minLength(3)],
        age: [commonRules.required(), commonRules.number(0, 120)],
      };

      const result = validateForm(data, rules);
      expect(result.isValid).toBe(false);
      expect(Object.keys(result.errors)).toHaveLength(3);
    });
  });

  describe('commonRules', () => {
    it('should provide validation rules', () => {
      expect(commonRules.required).toBeDefined();
      expect(commonRules.email).toBeDefined();
      expect(commonRules.ethereumAddress).toBeDefined();
      expect(commonRules.url).toBeDefined();
      expect(commonRules.minLength).toBeDefined();
      expect(commonRules.maxLength).toBeDefined();
      expect(commonRules.number).toBeDefined();
    });

    it('should create working validation rules', () => {
      const requiredRule = commonRules.required();
      expect(requiredRule.validator('test').isValid).toBe(true);
      expect(requiredRule.validator('').isValid).toBe(false);

      const emailRule = commonRules.email();
      expect(emailRule.validator('test@example.com').isValid).toBe(true);
      expect(emailRule.validator('invalid-email').isValid).toBe(false);
    });
  });
});
