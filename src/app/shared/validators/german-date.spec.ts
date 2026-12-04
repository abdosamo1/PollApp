import { FormControl } from '@angular/forms';
import { germanDateValidator, parseGermanDate } from './german-date';

describe('parseGermanDate', () => {
  it('parses a valid DD.MM.YYYY string', () => {
    expect(parseGermanDate('31.12.2025')).toEqual(new Date(2025, 11, 31));
  });

  it('rejects a wrong format', () => {
    expect(parseGermanDate('2025-12-31')).toBeNull();
    expect(parseGermanDate('1.1.2025')).toBeNull();
  });

  it('rejects an impossible date', () => {
    expect(parseGermanDate('31.02.2025')).toBeNull();
  });
});

describe('germanDateValidator', () => {
  it('allows an empty value', () => {
    expect(germanDateValidator(new FormControl(''))).toBeNull();
  });

  it('allows a real future date', () => {
    expect(germanDateValidator(new FormControl('01.01.2099'))).toBeNull();
  });

  it('flags a malformed date', () => {
    expect(germanDateValidator(new FormControl('06/01/2025'))).toEqual({ dateFormat: true });
  });

  it('flags a past date', () => {
    expect(germanDateValidator(new FormControl('11.11.1111'))).toEqual({ datePast: true });
  });
});
