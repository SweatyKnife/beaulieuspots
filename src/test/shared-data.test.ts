import { describe, expect, it } from 'vitest';
import { verifyAdminPasscode } from '@/lib/admin-security';
import { toLocationRow } from '@/lib/location-data';

describe('shared spot rules', () => {
  it('denies missing admin configuration', async () => {
    expect(await verifyAdminPasscode('test-only-private-code', undefined)).toBe(false);
  });
  it('denies incorrect admin passcodes', async () => {
    expect(await verifyAdminPasscode('wrong-private-test-code', 'test-only-private-code')).toBe(false);
  });
  it('accepts the matching private admin passcode', async () => {
    expect(await verifyAdminPasscode('test-only-private-code', 'test-only-private-code')).toBe(true);
  });
  it('preserves the chosen pin position and category online', () => {
    const row = toLocationRow({ name: 'Test spot', category: 'water', building: 'BU', floor: '1', description: '', coordinates: [48.1164, -1.6392] });
    expect(row.lat).toBe(48.1164); expect(row.lng).toBe(-1.6392); expect(row.category).toBe('water');
  });
});
