import TextUtils from './text-utils';

describe('TextUtils', () => {
  describe('getInitials', () => {
    it('should return first and last initials for a full name', () => {
      expect(TextUtils.getInitials('Juan Perez')).toBe('JP');
    });

    it('should return a single initial for a single-word name', () => {
      expect(TextUtils.getInitials('Juan')).toBe('J');
    });

    it('should uppercase lowercase input', () => {
      expect(TextUtils.getInitials('juan perez')).toBe('JP');
    });

    it('should use first and last of multi-word names', () => {
      expect(TextUtils.getInitials('Juan Carlos Perez')).toBe('JP');
    });

    it('should return empty string for empty input', () => {
      expect(TextUtils.getInitials('')).toBe('');
    });

    it('should return empty string for whitespace-only input', () => {
      expect(TextUtils.getInitials('   ')).toBe('');
    });

    it('should handle names with extra whitespace between words', () => {
      expect(TextUtils.getInitials('Juan   Perez')).toBe('JP');
    });
  });
});
