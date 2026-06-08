import { create } from 'zustand';
import type { AIMode, ChatMessage, DeploymentZone, MonitoringDataPoint, MonitoringStats, PlantCategory, PlantDetail, SimulationParams, SystemNotification, Trend, ZoneRecommendation, PlantCombo, ComboResult, ComboTarget } from '@/types';
import { BUILT_IN_PLANTS } from '@/data/plants';
import { LONDON_ZONES } from '@/data/zones';
import { computeCompatibility } from '@/combo-optimizer';

interface AppState {
  // Monitoring
  dataPoints: MonitoringDataPoint[];
  stats: MonitoringStats | null;
  isSimulating: boolean;
  maxDataPoints: number;
  simulationStartTime: number | null;

  // Plants
  plants: PlantDetail[];
  selectedPlant: PlantDetail | null;
  customPlants: PlantDetail[];

  // Plant Combos
  combos: PlantCombo[];
  activeComboId: string | null;
  activeComboResult: ComboResult | null;
  comboTarget: ComboTarget | null;

  // Map
  zones: DeploymentZone[];
  selectedZone: DeploymentZone | null;
  recommendations: ZoneRecommendation[];

  // AI
  aiMode: AIMode;
  chatMessages: ChatMessage[];
  isChatOpen: boolean;
  notifications: SystemNotification[];

  // Simulation params
  simParams: SimulationParams;

  // Actions
  addDataPoint: (dp: MonitoringDataPoint) => void;
  setStats: (stats: MonitoringStats) => void;
  setSimulating: (v: boolean) => void;
  clearDataPoints: () => void;
  setSimulationStartTime: (t: number | null) => void;
  addPlant: (plant: PlantDetail) => void;
  updatePlant: (id: string, data: Partial<PlantDetail>) => void;
  deletePlant: (id: string) => void;
  setSelectedPlant: (plant: PlantDetail | null) => void;
  // Combos
  createCombo: (name: string) => string;
  deleteCombo: (id: string) => void;
  setActiveCombo: (id: string | null) => void;
  addPlantToCombo: (comboId: string, plantId: string) => void;
  removePlantFromCombo: (comboId: string, plantId: string) => void;
  computeActiveCombo: () => void;
  setComboTarget: (target: ComboTarget | null) => void;
  // Map
  setSelectedZone: (zone: DeploymentZone | null) => void;
  setRecommendations: (r: ZoneRecommendation[]) => void;
  setAIMode: (mode: AIMode) => void;
  addChatMessage: (msg: ChatMessage) => void;
  toggleChat: () => void;
  addNotification: (n: SystemNotification) => void;
  markNotificationRead: (id: string) => void;
  updateSimParam: (key: keyof SimulationParams, value: number) => void;
  getDataWindow: (minutes: number) => MonitoringDataPoint[];
}

export const useAppStore = create<AppState>((set, get) => ({
  dataPoints: [],
  stats: null,
  isSimulating: false,
  maxDataPoints: 150, // 5 min at 2s interval
  simulationStartTime: null,
  plants: [...BUILT_IN_PLANTS],
  selectedPlant: null,
  customPlants: [],
  combos: [],
  activeComboId: null,
  activeComboResult: null,
  comboTarget: null,
  zones: [...LONDON_ZONES],
  selectedZone: null,
  recommendations: [],
  aiMode: 'passive',
  chatMessages: [
    { id: 'init', role: 'assistant', content: '🌱 您好！我是BodyLab Monitor的AI助手。我可以帮您监测装置状态、查看植物生长条件、推荐部署区域。请问有什么可以帮您的？', timestamp: new Date().toISOString() },
  ],
  isChatOpen: false,
  notifications: [],
  simParams: {
    base_pressure_pa: 3,
    cycle_period_s: 60,
    valve_opening_max: 0.7,
    update_interval_s: 2,
  },

  addDataPoint: (dp) => set((s) => {
    const updated = [dp, ...s.dataPoints].slice(0, s.maxDataPoints);
    return { dataPoints: updated };
  }),

  setStats: (stats) => set({ stats }),
  setSimulating: (v) => set({ isSimulating: v }),

  clearDataPoints: () => set({ dataPoints: [] }),

  setSimulationStartTime: (t) => set({ simulationStartTime: t }),

  addPlant: (plant) => set((s) => ({
    plants: [...s.plants, plant],
    customPlants: [...s.customPlants, plant],
  })),

  updatePlant: (id, data) => set((s) => ({
    plants: s.plants.map((p) => p.id === id ? { ...p, ...data } : p),
    customPlants: s.customPlants.map((p) => p.id === id ? { ...p, ...data } : p),
  })),

  deletePlant: (id) => set((s) => ({
    plants: s.plants.filter((p) => p.id !== id),
    customPlants: s.customPlants.filter((p) => p.id !== id),
    selectedPlant: s.selectedPlant?.id === id ? null : s.selectedPlant,
  })),

  setSelectedPlant: (plant) => set({ selectedPlant: plant }),

  // ── Combo actions ──
  createCombo: (name) => {
    const id = `combo_${Date.now()}`;
    const now = new Date().toISOString();
    const newCombo: PlantCombo = {
      id, name, createdAt: now, updatedAt: now, plants: [],
    };
    set((s) => ({ combos: [...s.combos, newCombo], activeComboId: id }));
    return id;
  },

  deleteCombo: (id) => set((s) => ({
    combos: s.combos.filter((c) => c.id !== id),
    activeComboId: s.activeComboId === id ? null : s.activeComboId,
    activeComboResult: s.activeComboId === id ? null : s.activeComboResult,
    comboTarget: s.activeComboId === id ? null : s.comboTarget,
  })),

  setActiveCombo: (id) => set({ activeComboId: id, activeComboResult: null }),

  addPlantToCombo: (comboId, plantId) => set((s) => {
    const combo = s.combos.find((c) => c.id === comboId);
    if (!combo || combo.plants.some((e) => e.plantId === plantId)) return s;
    const updated = {
      ...combo,
      plants: [...combo.plants, { plantId, addedAt: new Date().toISOString() }],
      updatedAt: new Date().toISOString(),
    };
    return { combos: s.combos.map((c) => (c.id === comboId ? updated : c)) };
  }),

  removePlantFromCombo: (comboId, plantId) => set((s) => {
    const combo = s.combos.find((c) => c.id === comboId);
    if (!combo) return s;
    const updated = {
      ...combo,
      plants: combo.plants.filter((e) => e.plantId !== plantId),
      updatedAt: new Date().toISOString(),
    };
    return { combos: s.combos.map((c) => (c.id === comboId ? updated : c)) };
  }),

  computeActiveCombo: () => {
    const { activeComboId, combos, plants } = get();
    if (!activeComboId) return;
    const combo = combos.find((c) => c.id === activeComboId);
    if (!combo || combo.plants.length < 2) return;
    const selected = combo.plants
      .map((e) => plants.find((p) => p.id === e.plantId))
      .filter((p): p is PlantDetail => p !== undefined);
    if (selected.length < 2) return;
    const result = computeCompatibility(selected);
    set({ activeComboResult: result, comboTarget: result.recommendedTargets });
  },

  setComboTarget: (target) => set({ comboTarget: target }),

  // ── Map ──
  setSelectedZone: (zone) => set({ selectedZone: zone }),
  setRecommendations: (r) => set({ recommendations: r }),
  setAIMode: (mode) => set({ aiMode: mode }),

  addChatMessage: (msg) => set((s) => ({
    chatMessages: [...s.chatMessages, msg],
  })),

  toggleChat: () => set((s) => ({ isChatOpen: !s.isChatOpen })),

  addNotification: (n) => set((s) => ({
    notifications: [n, ...s.notifications].slice(0, 20),
  })),

  markNotificationRead: (id) => set((s) => ({
    notifications: s.notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    ),
  })),

  updateSimParam: (key, value) => set((s) => ({
    simParams: { ...s.simParams, [key]: value },
  })),

  getDataWindow: (minutes) => {
    const { dataPoints } = get();
    const cutoff = Date.now() - minutes * 60000;
    return dataPoints.filter((dp) => new Date(dp.timestamp).getTime() > cutoff).reverse();
  },
}));
