import { describe, expect, it } from 'bun:test';
import {
  getEnabledFlagKey,
  normalizeEnabledFlag,
  readTemplateConfig,
} from './config';

describe('template config helpers', () => {
  it('namespaces the enabled flag key by mod name', () => {
    expect(getEnabledFlagKey('afnm-my-mod')).toBe('afnm-my-mod.enabled');
  });

  it('defaults to enabled when the flag is unset', () => {
    expect(readTemplateConfig({}, 'afnm-my-mod')).toEqual({ enabled: true });
  });

  it('treats 0 as disabled and any non-zero value as enabled', () => {
    expect(
      readTemplateConfig({ 'afnm-my-mod.enabled': 0 }, 'afnm-my-mod'),
    ).toEqual({ enabled: false });
    expect(
      readTemplateConfig({ 'afnm-my-mod.enabled': 1 }, 'afnm-my-mod'),
    ).toEqual({ enabled: true });
    expect(
      readTemplateConfig({ 'afnm-my-mod.enabled': 2 }, 'afnm-my-mod'),
    ).toEqual({ enabled: true });
  });

  it('normalizes booleans to numeric global flag values', () => {
    expect(normalizeEnabledFlag(true)).toBe(1);
    expect(normalizeEnabledFlag(false)).toBe(0);
  });
});
