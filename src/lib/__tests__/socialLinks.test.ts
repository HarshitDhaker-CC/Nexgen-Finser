import { describe, it, expect } from 'vitest';
import { SOCIAL_LINKS } from '../constants';

describe('Centralized Social Media Links Configuration', () => {
  it('defines entries for all 4 required platforms: YouTube, LinkedIn, Instagram, Facebook', () => {
    expect(SOCIAL_LINKS).toBeDefined();
    expect(SOCIAL_LINKS).toHaveProperty('youtube');
    expect(SOCIAL_LINKS).toHaveProperty('linkedin');
    expect(SOCIAL_LINKS).toHaveProperty('instagram');
    expect(SOCIAL_LINKS).toHaveProperty('facebook');
  });

  it('contains string values for each platform (empty or valid URL)', () => {
    const platforms = ['youtube', 'linkedin', 'instagram', 'facebook'] as const;
    platforms.forEach((platform) => {
      const val = SOCIAL_LINKS[platform];
      expect(typeof val).toBe('string');
      // If non-empty, must be a valid https URL for that platform
      if (val.trim().length > 0) {
        expect(val.startsWith('https://')).toBe(true);
        expect(val.toLowerCase()).toContain(platform);
      }
    });
  });

  it('does not contain dead href="#" or invalid javascript: links', () => {
    Object.values(SOCIAL_LINKS).forEach((url) => {
      expect(url).not.toBe('#');
      expect(url.startsWith('javascript:')).toBe(false);
    });
  });
});
