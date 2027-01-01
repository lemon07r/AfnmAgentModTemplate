import type {
  AvatarEffectShader,
  BreakthroughState,
  Buff,
  CharactersState,
  CombatEntity,
  CombatState,
  CraftingEntity,
  CraftingStatistic,
  CurrentCombatState,
  GameEvent,
  HistoryItem,
  InventoryItemState,
  ModAPI,
  ModReduxAPI,
  PhysicalStatistic,
  Rarity,
  Realm,
  RealmProgress,
  RecipeHarmonyType,
  RecipeItem,
  RecipeState,
  Scaling,
  SectState,
  Technique,
  TechniqueMasteryRarityMap,
  TournamentConfig,
  TournamentRewardTier,
} from 'afnm-types';

type Assert<T extends true> = T;
type Absent<T, K extends PropertyKey> = Extract<K, keyof T> extends never
  ? true
  : false;

// Removed fields must stay absent, not merely become optional.
type RemovedUtils = Assert<Absent<ModAPI['utils'], 'tPlural' | 'generateSkipTutorialFlags'>>;
type RemovedPhysicalStatUtils = Assert<
  Absent<
    ModAPI['utils'],
    | 'eyesToCritChance'
    | 'eyesToCritDamage'
    | 'eyesToCritMultiplier'
    | 'getResistance'
    | 'getItemEffectiveness'
    | 'dantianToMaxBarrier'
  >
>;
type RemovedActions = Assert<Absent<ModAPI['actions'], 'addRoom'>>;
type RemovedBackgrounds = Assert<Absent<ModAPI['gameData']['backgrounds'], 'birth' | 'teen'>>;
type RemovedScaling = Assert<Absent<Scaling, 'removeEqnForTooltip'>>;
type RemovedTechnique = Assert<Absent<Technique, 'secondaryType'>>;
type RemovedBuff = Assert<Absent<Buff, 'secondaryType'>>;
type RemovedParty = Assert<Absent<CharactersState, 'followSlotMember'>>;
type RemovedSectFields = Assert<Absent<SectState, 'populationTarget'>>;
type RemovedCraftingStats = Assert<
  Extract<CraftingStatistic, 'poolCostPercentage' | 'stabilityCostPercentage'> extends never ? true : false
>;
type DamageArity = Assert<Parameters<ModAPI['utils']['calculateDamage']>['length'] extends 7 ? true : false>;

/**
 * Compile-only contract for the documented AFNM 0.7.27 surface.
 * Not imported by the runtime bundle; calls below never run in the game.
 */
export function assertModApiSurface(
  api: ModAPI,
  screenApi: ModReduxAPI,
  breakthrough: BreakthroughState,
  entity: CraftingEntity,
  combatEntity: CombatEntity,
  recipe: RecipeItem,
  realm: Realm,
  realmProgress: RealmProgress,
  physicalStats: Record<PhysicalStatistic, number>,
  avatarShader: AvatarEffectShader,
  combatPayload: CombatState,
  gameEvent: GameEvent,
  label: string, // Dynamic input keeps compile-only fixtures out of translation extraction.
): void {
  const allBuffs: Record<string, Buff> = api.gameData.buffs;
  const physicalDefs = api.gameData.physicalStats;
  const forgedDefs = api.gameData.forgedStats;
  api.actions.getCoreFormationAltarStats(breakthrough);
  const statInterceptor: NonNullable<Buff['interceptBuffEffects']>[number] = {
    statFilter: ['power'],
    effects: [],
  };

  api.actions.addStartingTreasure({
    name: label,
    description: api.utils.tr(label),
    items: [], // Non-empty bundles must also register their items with addItem.
  });
  api.actions.addChildBackground({ name: label, description: label }, null);
  api.actions.addCombatVfx({ name: label, attack: [], support: [] });
  const tournament: TournamentConfig = {
    id: 'contract_tournament',
    title: label,
    realm,
    roster: () => [],
    participantBuffs: [],
    roundKinds: ['combat', 'crafting'],
  };
  const reward: TournamentRewardTier = { placementMin: 1, items: [], money: 100 };
  api.actions.addTournamentConfig(tournament);
  api.actions.addTournamentReward(tournament.id, reward);
  const treasures = api.gameData.startingTreasures;
  const backgroundTreasures: typeof treasures = api.gameData.backgrounds.treasures;
  const vfx = api.gameData.combatVfx;
  const tournaments: TournamentConfig[] = api.gameData.tournamentConfigs;

  const scaling: Scaling = { value: 1, stat: 'power', eqn: 'power', keepEqnForTooltip: true };
  const hybrid: Technique = { name: label, icon: '', type: ['blood', 'cloud'], effects: [] };
  api.actions.addTechnique(hybrid);
  const costs: Partial<Record<CraftingStatistic, number>> = {
    qiCostReduction: 0,
    qiCostPenalty: 0,
    stabilityCostReduction: 0,
    stabilityCostPenalty: 0,
  };
  const harmonies = {
    forge: true,
    alchemical: true,
    inscription: true,
    resonance: true,
    formless: true,
    enhancingEcho: true,
    eccentricDecree: true,
    captivatingCadence: true,
    returningCycle: true,
  } satisfies Record<RecipeHarmonyType, boolean>;

  const damage: number = api.utils.calculateDamage(100, 10, 0, 0, realm, realmProgress, 0);
  const critChance: number = api.utils.getPhysicalStatValue('critchance', physicalStats);
  const recipeStats = api.utils.defaultRecipeStats;
  const progress = api.utils.defaultProgressState;
  api.utils.getNextCondition(progress);
  api.utils.getNextCondition(progress, entity);
  api.utils.getMaxCompletion(recipe, recipeStats, realm, 1);
  api.utils.getMaxPerfection(recipe, recipeStats, realm, 1);

  const components: ModReduxAPI['components'] = api.components;
  const tooltip = components.tooltips.ItemTooltip;
  const recipeRow = components.recipes.RecipeRow;
  const itemComponent = components.ItemComponent;
  const inventoryActions = components.InventoryActions;
  const virtualGrid = components.VirtualInventoryGrid;
  const flowBinding = components.GameFlowBinding;
  const glyphs = components.childhoodGlyphs;
  const screenComponents: typeof components = screenApi.components;
  const markup: string = api.utils.expandTooltipTemplate('<num>{n}</num>', new Map([['n', '1']]), false);
  api.utils.parseTooltipLine(api.utils.expandTooltipTags(markup));
  screenApi.utils.parseTooltipLine(screenApi.utils.expandTooltipTemplate(markup, new Map()));
  screenApi.utils.expandTooltipTags(markup);

  // 0.7.18 - 0.7.27 UI overrides, inventory flows, forging, theming, and combat simulation
  const unregisterInventory = api.ui.overrideInventory({
    contexts: ['player', 'event'],
    component: () => null,
  });
  const unregisterItemAction = api.hooks.onItemAction('pill', (groups, _item) => groups);
  const unregisterReharmonizeReq = api.hooks.onDeriveEquipmentReharmonizeRequirement(
    (_base, costItems, resultItem) => ({ costItems, resultItem }),
  );
  const unregisterReharmonizeDone = api.hooks.onCompleteEquipmentReharmonize(
    (_base, costItems, resultItem) => ({ costItems, resultItem }),
  );
  const unregisterConsume = api.hooks.onConsumeItem(() => undefined);
  const unregisterLoad = api.hooks.onGameLoad((s) => s);
  const unregisterDelete = api.hooks.onDeleteCharacter(() => undefined);
  const unregisterBeforeStep = api.hooks.onCombatBeforeStep((_step, ctx) => ctx);
  const unregisterAfterStep = api.hooks.onCombatAfterStep((_step, ctx) => ctx);
  const unregisterRoundStart = api.hooks.onCombatRoundStart((ctx) => ctx);
  const unregisterRoundEnd = api.hooks.onCombatRoundEnd((ctx) => ctx);

  api.actions.addAwakening('eyes', physicalDefs.eyes.forging.base);
  api.actions.overrideForging('eyes', { base: forgedDefs.eyes.base });
  api.actions.addAvatarShader(label, avatarShader);
  api.actions.addTranslation('en', {});
  api.actions.setLanguageFontSize('en', 1);
  api.actions.addCustomFont(label, label, 'woff2');
  api.actions.setCustomFontFamily(label);
  api.actions.addThemeOverride({});

  const combatStateNow: CurrentCombatState | undefined = api.combat?.getCombatState();
  const inCombat: boolean = api.combat?.isInCombat() ?? false;
  const combatLog = api.combat?.getCombatLog() ?? [];

  const simInitial = api.utils.initCombat(combatPayload, {}, []);
  const simRound = api.utils.beginRound(simInitial);
  const simStep = api.utils.advanceRound(simRound);
  const simBurst = api.utils.advanceRoundBurst(simStep);
  const simClone = api.utils.cloneCombatState(simBurst);
  api.utils.dropRenderOutput(simClone);
  api.utils.withAssessmentObserver(
    () => undefined,
    () => 0,
  );
  const state = api.getGameStateSnapshot();
  api.utils.initialisePlayerCombatEquipment(state.player.player, combatEntity, simClone);
  api.utils.updatePlayerStanceFromRule(state.player.player, combatEntity, simClone);

  const itemActions = screenApi.useItemActions({ name: label, stacks: 1 });
  const itemKey: string = screenApi.actions.getItemKey({ name: label, stacks: 1 });
  screenApi.actions.toggleFavoriteItem(itemKey);
  const inspected: boolean = screenApi.actions.inspectItem({ name: label, stacks: 1 });
  screenApi.actions.advanceTutorial();
  const started: boolean = screenApi.actions.startEvent(gameEvent);
  const usable = screenApi.utils.isUsableItem;
  const catMatch = screenApi.utils.matchesInventoryCategory;
  const searchMatch = screenApi.utils.matchesInventorySearch;
  const selFlow = screenApi.utils.itemSelectionFlow([]);

  // 0.7.24 - 0.7.27 inventory rules, tab hosting, registries, and save-only options
  api.actions.registerOptionsUI(() => null, { saveOnly: true });
  const hostedTabs = screenApi.useModTabs('inventory');
  const hostComponents = [components.EquipmentComponent, components.ModTabContent];
  screenApi.actions.setFavoriteItems([itemKey]);
  screenApi.actions.addItem({ name: label, stacks: 2 });
  const matches: boolean =
    api.utils.fuzzyMatch(label, label) &&
    api.utils.matchesItemDescription({ name: label }, { name: label });
  const owned: number = api.utils.countMatchingItemStacks(state.inventory.items, { name: label });
  const realmNames: Readonly<Record<Realm, string>> = api.gameData.realmToName;
  const rarityOrder: readonly Rarity[] = api.gameData.rarities;
  const registries = [api.gameData.corruptions, api.gameData.worldAspects, api.gameData.lifeforms];

  const changes: Record<Rarity, number> = {
    mundane: 1, qitouched: 2, empowered: 3, resplendent: 4, incandescent: 5, transcendent: 6,
  };
  const upgrades = {
    mundane: undefined, qitouched: undefined, empowered: { tooltip: label, change: 1 },
    resplendent: undefined, incandescent: undefined, transcendent: undefined,
  };
  const utils = api.utils;
  const masteries: Record<string, TechniqueMasteryRarityMap> = {
    explicit: utils.createUpgradeMap('stacks', 'empowered', upgrades),
    simple: utils.createUpgradeMapSimple('stacks', 'empowered', '{change}', false, changes),
    stepped: utils.createUpgradeMapStepped('stacks', 'empowered', '{change}', 5),
    percent: utils.create30PercentUpgradeMap('duration', 'empowered', '{change}%'),
    power: utils.createPowerUpgradeMap('basePower', 'empowered'),
    scaling: utils.createScalingUpgradeMap('scaling', 'empowered'),
    damage: utils.createDamageUpgradeMap('damage', 'empowered'),
    healing: utils.createHealingUpgradeMap('healing', 'empowered', label),
    barrier: utils.createBarrierUpgradeMap('barrier', 'empowered'),
    temporaryHealth: utils.createTemporaryHealthUpgradeMap('temphp', 'empowered'),
    stacks: utils.createStacksUpgradeMap('stacks', 'empowered', label, 3),
    cleanse: utils.createCleanseUpgradeMap('stacks', 'empowered', label, 3, 'cleansed'),
    inflicted: utils.createStacksInflictedUpgradeMap('stacks', 'empowered', label, 3),
    cost: utils.createCostUpgradeMap('cost', 'empowered', label, -3),
    requirement: utils.createRequirementUpgradeMap('requirement', 'empowered', label, -3),
    max: utils.createMaxIncreaseUpgradeMap('max', 'empowered', [label], 3),
    single: utils.createSingleTierMastery({ kind: 'effect', effects: [] }),
    round: utils.createRoundBuffMap(allBuffs[label], 'empowered', 10, 'buffSelf'),
    stackingRound: utils.createStackingRoundBuffMap(allBuffs[label], 'empowered', changes, 'buffTarget'),
  };
  utils.createFullKindMap(masteries);
  utils.createCraftingUpgradeMap('stacks', 'empowered', upgrades);
  utils.createCraftingUpgradeMapSimple('stacks', 'empowered', '{change}', false, changes);
  utils.createCraftingUpgradeMapStepped('stacks', 'empowered', '{change}', 5);
  utils.createCraftingPowerUpgradeMap('power', 'empowered', '{change}%');
  utils.createCraftingPerfectionUpgradeMap('perfection', 'empowered');
  utils.createCraftingCompletionUpgradeMap('completion', 'empowered');
  utils.createCraftingPoolUpgradeMap('pool', 'empowered');
  utils.createCraftingStabilityUpgradeMap('stability', 'empowered');
  utils.createCraftingStacksUpgradeMap('stacks', 'empowered', label, 3);
  utils.createCraftingCostUpgradeMap('cost', 'empowered', label, -3);
  utils.createCraftingMaxIncreaseUpgradeMap('max', 'empowered', [label], 3);

  const sect: SectState = state.sect;
  const archive: string[] | undefined = sect.populationEventArchive;
  const battles = state.battles;
  const monthSummaries = state.month.summaries;
  const combatBias = state.gameData.combatUsageBias;
  const attunements: InventoryItemState['attunements'] = state.inventory.items[0]?.attunements;
  const corruption: InventoryItemState['corruption'] = state.inventory.items[0]?.corruption;
  const savedProd: RecipeState['savedProduction'] = state.inventory.recipes[0]?.savedProduction;
  const extraFlames = state.player.player.extraFlames;
  const bracket: Pick<typeof state.tournament, 'tournamentId' | 'seed' | 'fighterHealth' | 'tournamentBuffs' | 'craftChallenge'> = state.tournament;
  const historyText: HistoryItem['text'] = utils.tr(label);
  utils.t(historyText);

  void [
    hostedTabs, hostComponents, matches, owned, realmNames, rarityOrder, registries,
    statInterceptor, backgroundTreasures, vfx, tournaments, scaling, costs, harmonies,
    damage, critChance, tooltip, recipeRow, itemComponent, inventoryActions, virtualGrid,
    flowBinding, glyphs, screenComponents, unregisterInventory, unregisterItemAction,
    unregisterReharmonizeReq, unregisterReharmonizeDone, unregisterConsume, unregisterLoad,
    unregisterDelete, unregisterBeforeStep, unregisterAfterStep, unregisterRoundStart,
    unregisterRoundEnd, combatStateNow, inCombat, combatLog, itemActions, inspected,
    started, usable, catMatch, searchMatch, selFlow, sect, archive, battles,
    monthSummaries, combatBias, attunements, corruption, savedProd, extraFlames, bracket,
  ];
}
