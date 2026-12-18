import { describe, it, expect } from 'vitest';
import { majorVersion, updateFlags, isSnoozed, snoozeValue, parseNotes } from './update-info';

describe('update-info', () => {
  it('reads the major version', () => {
    expect(majorVersion('1.2.3')).toBe(1);
    expect(majorVersion('0.9.0')).toBe(0);
    expect(majorVersion('nope')).toBe(0);
  });

  it('flags breaking on a major bump or a breaking note', () => {
    expect(updateFlags('1.4.0', '2.0.0', 'feat: x').breaking).toBe(true);
    expect(updateFlags('0.1.0', '0.2.0', 'BREAKING CHANGE: y').breaking).toBe(true);
    expect(updateFlags('0.1.0', '0.2.0', 'feat: y').breaking).toBe(false);
  });

  it('flags security from the notes', () => {
    expect(updateFlags('0.1.0', '0.1.1', 'fix(security): patch').security).toBe(true);
    expect(updateFlags('0.1.0', '0.1.1', 'Sicherheitsfix').security).toBe(true);
    expect(updateFlags('0.1.0', '0.1.1', 'fix: typo').security).toBe(false);
  });

  it('snoozes a version for 7 days', () => {
    const now = 1_000_000;
    const raw = snoozeValue('1.0.0', now);
    expect(isSnoozed('1.0.0', raw, now + 1000)).toBe(true);
    expect(isSnoozed('1.0.0', raw, now + 8 * 24 * 60 * 60 * 1000)).toBe(false);
    expect(isSnoozed('1.0.1', raw, now + 1000)).toBe(false);
    expect(isSnoozed('1.0.0', null, now)).toBe(false);
    expect(isSnoozed('1.0.0', 'garbage', now)).toBe(false);
  });
  it('parses notes into headings, items and text', () => {
    expect(parseNotes('### Features\n- a\n* b\n\nplain\n# Big')).toEqual([
      { kind: 'heading', text: 'Features' },
      { kind: 'item', text: 'a' },
      { kind: 'item', text: 'b' },
      { kind: 'text', text: 'plain' },
      { kind: 'heading', text: 'Big' },
    ]);
  });
});
