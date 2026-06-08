/**
 * PlantModelDataPanel — 植物参数 ↔ 模型变换 实时数据对照面板
 *
 * Renders a comprehensive two-way mapping table:
 *   Left side:  Selected plant dimensions & requirements (input)
 *   Right side: Model transform parameters & real-time state (output)
 *
 * Used on both ModelPage and Dashboard to show the full correlation.
 */
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Ruler, Thermometer, Droplets, Sun, Maximize2, Layers,
  ArrowRight, TreePine, Gauge, Wind, Activity,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { computeModelTransform, HABIT_MODIFIERS } from '@/combo-optimizer/plantModelMapper';
import type { PlantDetail } from '@/types';

// ── Sub-components ──

/** Single row: label → value pair with optional unit and color bar */
function DataRow({ label, value, unit, sub, barPct, barColor }: {
  label: string; value: string; unit?: string;
  sub?: string; barPct?: number; barColor?: string;
}) {
  return (
    <div className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-[#1A1A24] transition-colors">
      <span className="text-xs text-[#94A3B8]">{label}</span>
      <div className="flex items-center gap-1.5">
        {barPct !== undefined && (
          <div className="w-12 h-1.5 bg-[#1A1A24] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, barPct)}%`, backgroundColor: barColor || '#4ADE80' }}
            />
          </div>
        )}
        <span className="text-xs font-mono font-semibold text-[#F1F1F3]">{value}</span>
        {unit && <span className="text-[10px] text-[#64748B]">{unit}</span>}
        {sub && <span className="text-[10px] text-[#64748B] ml-1">({sub})</span>}
      </div>
    </div>
  );
}

/** Section divider with icon */
function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 py-1.5 border-b border-[#1E1E2A]">
      <span className="text-[#64748B]">{icon}</span>
      <span className="text-xs font-semibold text-[#F1F1F3] uppercase tracking-wide">{title}</span>
    </div>
  );
}

/** Mini habit badge */
function HabitBadge({ habit }: { habit: string }) {
  const mod = HABIT_MODIFIERS[habit];
  const label = mod?.label ?? habit;
  const ySign = (mod?.yBias ?? 0) >= 0 ? '↑' : '↓';
  const xzSign = (mod?.xzBias ?? 0) >= 0 ? '↔' : '→';
  return (
    <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full bg-[#1A1A24] text-[#94A3B8] border border-[#1E1E2A]">
      {label} {ySign}{xzSign}
    </span>
  );
}

// ── Main component ──

interface Props {
  /** If true, renders in compact mode for Dashboard sidebar */
  compact?: boolean;
}

export function PlantModelDataPanel({ compact = false }: Props) {
  const comboTarget = useAppStore((s) => s.comboTarget);
  const activeComboResult = useAppStore((s) => s.activeComboResult);
  const combos = useAppStore((s) => s.combos);
  const activeComboId = useAppStore((s) => s.activeComboId);
  const dataPoints = useAppStore((s) => s.dataPoints);
  const latest = dataPoints[0];

  // Resolve plants from active combo
  const activeCombo = combos.find((c) => c.id === activeComboId);
  const comboPlants = useMemo((): PlantDetail[] => {
    if (!activeCombo) return [];
    const allPlants = useAppStore.getState().plants;
    return activeCombo.plants
      .map((e) => allPlants.find((p) => p.id === e.plantId))
      .filter((p): p is PlantDetail => p != null);
  }, [activeCombo]);

  const modelTransform = useMemo(
    () => computeModelTransform(comboPlants, comboTarget?.tempC ?? null, !!comboTarget),
    [comboPlants, comboTarget],
  );

  if (!comboTarget || !activeComboResult || modelTransform.plantCount === 0) {
    return null;
  }

  // Real-time airbag data
  const airbag1 = latest?.airbags[0];
  const airbag2 = latest?.airbags[1];
  const airbag3 = latest?.airbags[2];
  const hasLiveData = !!latest;

  // Current temp error
  const currentAvgTemp = hasLiveData
    ? (airbag1!.internal_temp_c + airbag2!.internal_temp_c + airbag3!.internal_temp_c) / 3
    : null;
  const tempError = currentAvgTemp !== null ? currentAvgTemp - comboTarget.tempC : null;
  const tempErrorPct = tempError !== null ? Math.min(100, Math.abs(tempError) / 5 * 100) : null;

  // 3D model scales (same computation as useModelAnimation)
  const countFactor = Math.min(1, modelTransform.plantCount / 10);
  const tempFactorModel = (comboTarget.tempC - 15) / 15;
  const liveHeightScale = 0.4 + countFactor * 2.2 - tempFactorModel * 0.3;
  const liveWidthScale = 0.3 + countFactor * 1.4 + tempFactorModel * 0.2;

  const maxPlantHeight = Math.max(...modelTransform.plantHeights.map((p) => p.heightCm), 1);

  if (compact) {
    // ── Compact mode for Dashboard ──
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-base p-3 space-y-2"
      >
        <SectionHeader icon={<TreePine size={14} />} title="Plant→Model Data" />

        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: '模型高度', value: `${liveHeightScale.toFixed(2)}x`, sub: `${modelTransform.plantHeights.length}株` },
            { label: '模型宽度', value: `${liveWidthScale.toFixed(2)}x`, sub: modelTransform.dominantHabit },
            { label: '目标温度', value: `${comboTarget.tempC}°C`, sub: tempError !== null ? `${tempError >= 0 ? '+' : ''}${tempError.toFixed(1)}°C偏差` : '--' },
          ].map((d) => (
            <div key={d.label} className="bg-[#1A1A24] rounded-xl p-2">
              <div className="text-[10px] text-[#64748B]">{d.label}</div>
              <div className="text-sm font-bold text-[#F1F1F3]">{d.value}</div>
              <div className="text-[10px] text-[#64748B]">{d.sub}</div>
            </div>
          ))}
        </div>

        {/* Live airbag ↔ plant mapping */}
        {hasLiveData && (
          <div className="text-[10px] space-y-0.5">
            <div className="flex items-center gap-2 text-[#64748B]">
              <Activity size={11} />
              气囊状态 → 植物需求对照
            </div>
            {[airbag1, airbag2, airbag3].map((bag, i) => (
              <div key={i} className="flex items-center justify-between px-2 py-0.5 bg-[#1A1A24]/50 rounded">
                <span className="text-[#94A3B8]">气囊{i + 1}</span>
                <span className="font-mono text-[#F1F1F3]">
                  {bag!.volume_liters.toFixed(1)}L
                </span>
                <span className="font-mono text-[#EC4899]">
                  {bag!.internal_temp_c.toFixed(1)}°C
                </span>
                <span className="font-mono text-[#64748B]">
                  {bag!.pressure_pa.toFixed(2)}Pa
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  // ── Full mode for ModelPage ──
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-base overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-[rgba(74,222,128,0.08)] to-[rgba(74,222,128,0.04)] px-4 py-3 border-b border-[#1E1E2A]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#F1F1F3] flex items-center gap-2">
            <Layers size={15} className="text-[#A78BFA]" />
            植物参数 ↔ 模型变换 数据对照表
          </h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#4ADE80] text-[#0A0A0F] font-medium">
            {modelTransform.plantCount} 植物 · {modelTransform.dominantHabit}
          </span>
        </div>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ═══ LEFT: Plant Input Parameters ═══ */}
          <div className="space-y-3">
            <SectionHeader icon={<TreePine size={14} />} title="植物输入 (Plant Input)" />

            {/* Per-plant dimension table */}
            <div className="space-y-1">
              <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-1 text-[10px] text-[#64748B] px-2">
                <span>植物名</span>
                <span className="text-center">株高</span>
                <span className="text-center">冠幅</span>
                <span className="text-center">习性</span>
              </div>
              {modelTransform.plantHeights.map((ph) => {
                const plant = comboPlants.find((p) => p.name === ph.name);
                const habit = plant?.growth_habit ?? 'upright';
                const barPct = (ph.heightCm / maxPlantHeight) * 100;
                return (
                  <div key={ph.name}
                    className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-1 items-center py-1 px-2 rounded-lg hover:bg-[#1A1A24] transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <div className="w-1 h-4 rounded-full bg-[#64748B]/30">
                        <div className="w-full rounded-full bg-[#4ADE80]" style={{ height: `${barPct}%` }} />
                      </div>
                      <span className="text-xs text-[#F1F1F3] font-medium truncate">{ph.name}</span>
                    </div>
                    <span className="text-xs font-mono text-[#94A3B8] text-center">{ph.heightCm}cm</span>
                    <span className="text-xs font-mono text-[#94A3B8] text-center">{ph.widthCm}cm</span>
                    <span className="text-center"><HabitBadge habit={habit} /></span>
                  </div>
                );
              })}
            </div>

            {/* Aggregate plant requirements */}
            <SectionHeader icon={<Thermometer size={13} />} title="综合环境需求" />
            <div className="space-y-0.5">
              <DataRow label="温度范围" value={`${comboTarget.tempRange.min}-${comboTarget.tempRange.max}`} unit="°C" />
              <DataRow label="目标温度" value={`${comboTarget.tempC}`} unit="°C" />
              <DataRow label="湿度范围" value={`${comboTarget.humidityRange.min}-${comboTarget.humidityRange.max}`} unit="%" />
              <DataRow label="光照范围" value={`${comboTarget.lightRange.min.toLocaleString()}-${comboTarget.lightRange.max.toLocaleString()}`} unit="lux" />
              <DataRow label="Water间隔" value={`every ${comboTarget.wateringIntervalDays}d`} sub={`${comboTarget.wateringMlPerWeek}ml/周`} />
              <DataRow label="土壤pH" value={`${comboTarget.soilPhRange.min}-${comboTarget.soilPhRange.max}`} />
            </div>
          </div>

          {/* ═══ RIGHT: Model Transform Output ═══ */}
          <div className="space-y-3">
            <SectionHeader icon={<Maximize2 size={14} />} title="模型变换输出 (Model Output)" />

            {/* 3D model scale mapping */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Y轴缩放(高度)', value: `${liveHeightScale.toFixed(2)}x`, bar: liveHeightScale / 3.5 * 100, color: '#4ADE80', sub: '植物株高 → 模型高度' },
                { label: 'XZ轴缩放(宽度)', value: `${liveWidthScale.toFixed(2)}x`, bar: liveWidthScale / 2.5 * 100, color: '#22C55E', sub: '冠幅 → 模型腰围' },
                { label: '杆粗系数', value: `${modelTransform.rodThickness.toFixed(2)}x`, bar: modelTransform.rodThickness / 2 * 100, color: '#FFA726', sub: '载荷需求' },
                { label: '膜透明度', value: `${(modelTransform.membraneOpacity * 100).toFixed(0)}%`, bar: modelTransform.membraneOpacity * 100, color: '#A78BFA', sub: '冠层密度' },
              ].map((d) => (
                <div key={d.label} className="bg-[#1A1A24] rounded-xl p-2.5">
                  <div className="text-[10px] text-[#64748B] mb-1">{d.label}</div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-base font-bold text-[#F1F1F3]">{d.value}</span>
                    <div className="flex-1 h-1.5 bg-[#0A0A0F] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${d.bar}%`, backgroundColor: d.color }} />
                    </div>
                  </div>
                  <div className="text-[9px] text-[#64748B] mt-0.5">{d.sub}</div>
                </div>
              ))}
            </div>

            {/* Per-airbag expansion mapping */}
            <SectionHeader icon={<Wind size={13} />} title="气囊膨胀映射" />
            <div className="space-y-1">
              {modelTransform.airbagExpansions.map((exp, i) => {
                const liveVol = latest?.airbags[i]?.volume_liters;
                const livePres = latest?.airbags[i]?.pressure_pa;
                const liveTemp = latest?.airbags[i]?.internal_temp_c;
                return (
                  <div key={i} className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-[#1A1A24]">
                    <span className="text-xs font-semibold text-[#94A3B8] w-12">气囊{i + 1}</span>
                    <div className="flex-1 h-2 bg-[#1A1A24] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#64748B] to-[#4ADE80] transition-all duration-500"
                        style={{ width: `${exp * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-[#94A3B8] w-10 text-right">{(exp * 100).toFixed(0)}%</span>
                    {hasLiveData && (
                      <span className="text-[10px] font-mono text-[#64748B] w-24 text-right">
                        {liveVol!.toFixed(1)}L · {livePres!.toFixed(2)}Pa
                      </span>
                    )}
                    {hasLiveData && (
                      <span className={`text-[10px] font-mono w-14 text-right ${(liveTemp! - comboTarget.tempC) > 0.5 ? 'text-[#EC4899]' : (liveTemp! - comboTarget.tempC) < -0.5 ? 'text-[#4ADE80]' : 'text-[#A78BFA]'}`}>
                        {liveTemp!.toFixed(1)}°C
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Temperature control status */}
            {hasLiveData && tempError !== null && (
              <>
                <SectionHeader icon={<Gauge size={13} />} title="温度控制实时状态" />
                <div className="space-y-1">
                  <DataRow
                    label="目标温度"
                    value={`${comboTarget.tempC}°C`}
                    sub="植物需求"
                  />
                  <DataRow
                    label="当前均温"
                    value={`${currentAvgTemp!.toFixed(1)}°C`}
                    sub={`偏差 ${tempError >= 0 ? '+' : ''}${tempError.toFixed(1)}°C`}
                    barPct={tempErrorPct ?? 0}
                    barColor={tempError > 0 ? '#EC4899' : '#4ADE80'}
                  />
                  <DataRow
                    label="环境温度"
                    value={`${latest!.ambient_temp_c}°C`}
                    sub="伦敦·6月"
                  />
                  <DataRow
                    label="气压修正"
                    value={`${tempError >= 0 ? '+' : ''}${(tempError * 0.5).toFixed(1)} Pa`}
                    sub={tempError > 0 ? '↑冷却加强' : tempError < 0 ? '↓冷却减弱' : '稳定'}
                  />
                  <DataRow
                    label="Light (lux)"
                    value={`${latest!.light_lux.toLocaleString()}`}
                    unit="lux"
                  />
                </div>
              </>
            )}

            {/* Growth habit → shape visualization */}
            <SectionHeader icon={<Activity size={13} />} title="生长习性→形态变换" />
            <div className="flex flex-wrap gap-1.5">
              {comboPlants.slice(0, 8).map((plant) => {
                const mod = HABIT_MODIFIERS[plant.growth_habit];
                if (!mod) return null;
                return (
                  <span key={plant.id}
                    className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg bg-[#1A1A24] border border-[#1E1E2A] text-[#94A3B8]"
                  >
                    <span className="truncate max-w-[60px]">{plant.name}</span>
                    <span className="text-[#64748B]">→</span>
                    <span className="font-mono text-[#F1F1F3]">
                      Y{mod.yBias >= 0 ? '+' : ''}{mod.yBias.toFixed(2)} XZ{mod.xzBias >= 0 ? '+' : ''}{mod.xzBias.toFixed(2)}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Correlation summary ── */}
        <div className="mt-4 pt-3 border-t border-[#1E1E2A] flex items-center justify-center gap-6 text-[10px] text-[#64748B]">
          <span className="flex items-center gap-1">
            <ArrowRight size={11} className="text-[#64748B]" />
            株高{modelTransform.plantHeights.map(p => p.heightCm).join('/')}cm
          </span>
          <span className="text-[#64748B]">→</span>
          <span className="flex items-center gap-1 font-mono text-[#94A3B8]">
            Y={liveHeightScale.toFixed(2)}x XZ={liveWidthScale.toFixed(2)}x
          </span>
          <span className="text-[#64748B]">→</span>
          <span className="flex items-center gap-1">
            气囊{modelTransform.airbagExpansions.map(e => (e * 100).toFixed(0) + '%').join('/')}
          </span>
          <span className="text-[#64748B]">→</span>
          <span className="flex items-center gap-1 font-semibold text-[#F1F1F3]">
            目标 {comboTarget.tempC}°C
          </span>
        </div>
      </div>
    </motion.div>
  );
}
