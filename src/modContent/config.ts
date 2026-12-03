export type TemplateConfig = {
  enabled: boolean;
};

export function getEnabledFlagKey(modName: string): string {
  return `${modName}.enabled`;
}

export function readTemplateConfig(
  flags: Readonly<Record<string, number>>,
  modName: string,
): TemplateConfig {
  return {
    enabled: (flags[getEnabledFlagKey(modName)] ?? 1) !== 0,
  };
}

export function normalizeEnabledFlag(enabled: boolean): number {
  return enabled ? 1 : 0;
}
