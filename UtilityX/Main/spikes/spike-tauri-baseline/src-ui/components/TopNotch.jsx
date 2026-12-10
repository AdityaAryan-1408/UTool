import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, BatteryCharging, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clipboard, Cpu, Flame, Grid2X2, Image as ImageIcon, Inbox, LayoutDashboard, MemoryStick, Power, Radio, Settings, SlidersHorizontal } from 'lucide-react';

import OutwardEars from './notch/OutwardEars';
import SettingsModal from './SettingsModal';
import AppsTab from './tabs/AppsTab';
import ClipboardTab from './tabs/ClipboardTab';
import ControlsTab from './tabs/ControlsTab';
import OverviewTab from './tabs/OverviewTab';
import PowerTab from './tabs/PowerTab';
import ShelfTab from './tabs/ShelfTab';
import StatsTab from './tabs/StatsTab';
import WallpaperTab from './tabs/WallpaperTab';
import { invokeTauri, invokeTauriStrict } from '../utils/tauriBridge';
import { getNotchGreeting } from '../utils/notchGreeting';
import { dispatchOllumiEvent, listenOllumiEvent, readPreference, THEMES, writePreference } from '../utils/ollumi';

const TRANSITION = { type: 'tween', duration: 0.26, ease: [0.22, 1, 0.36, 1] };

// The V2 shell intentionally keeps the established tab components and their
// Tauri bridge. Each tab can now be rebuilt behind this shared visual system.
const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'shelf', label: 'Shelf', icon: Inbox },
  { id: 'stats', label: 'Stats', icon: Activity },
  { id: 'clipboard', label: 'Clipboard', icon: Clipboard },
  { id: 'apps', label: 'Apps', icon: Grid2X2 },
  { id: 'wallpaper', label: 'Wallpaper', icon: ImageIcon },
  { id: 'controls', label: 'Controls', icon: SlidersHorizontal },
  { id: 'power', label: 'Power', icon: Power },
];

const TAB_HEIGHTS = { overview: 620, shelf: 620, stats: 590, clipboard: 570, apps: 570, wallpaper: 640, controls: 570, power: 500 };

function getAccent(themeId) {
  const selected = THEMES.find((theme) => theme.id === themeId) || THEMES[0];
  return {
    name: selected.label,
    primary: selected.color,
    primaryLight: selected.color,
    primaryDark: selected.color,
    rgb: selected.color.match(/[\da-f]{2}/gi)?.slice(0, 3).map((part) => parseInt(part, 16)).join(', ') || '214, 166, 60',
    bgAlpha: selected.muted,
    borderAlpha: selected.glow,
    activeText: '#090909',
  };
}

export default function TopNotch({ onSelectWallpaper, wallpaperIndex = 0, settingsRequest, onSettingsRequestHandled, pendingScreenshot, onClearPendingScreenshot }) {
  const [stage, setStage] = useState('idle');
  const [activeTab, setActiveTab] = useState('overview');
  const [displayName, setDisplayName] = useState(() => readPreference('ollumi-display-name', ['winutilx-display-name'], ''));
  const [accentTheme, setAccentTheme] = useState(() => {
    const saved = readPreference('ollumi-v2-accent-theme', [], 'gold');
    return saved === 'neon' ? 'neon-white' : saved;
  });
  const [surfaceMode, setSurfaceMode] = useState(() => readPreference('ollumi-v2-surface-mode', [], 'glass'));
  const [dockEdge, setDockEdge] = useState(() => readPreference('ollumi-v2-dock-edge', [], 'top'));
  const [sizePreset, setSizePreset] = useState(() => readPreference('ollumi-v2-size-preset', [], 'standard'));
  const [floatingIsland, setFloatingIsland] = useState(() => readPreference('ollumi-v2-floating-island', [], 'false') === 'true');
  const [isLayoutOpen, setIsLayoutOpen] = useState(false);
  const [hoverDetails, setHoverDetails] = useState(() => {
    try {
      const saved = JSON.parse(readPreference('ollumi-hover-details', ['winutilx-hover-details'], '["cpu","memory"]'));
      return Array.isArray(saved) ? saved.slice(0, 3) : ['cpu', 'memory'];
    } catch { return ['cpu', 'memory']; }
  });
  const [telemetry, setTelemetry] = useState({ cpu_percent: 0, ram_mb: 0, battery_percent: 0, is_plugged: false });
  const [systemMemoryGb, setSystemMemoryGb] = useState(null);
  const [recentClipboardQueue, setRecentClipboardQueue] = useState([]);
  const [clipboardQueueUntil, setClipboardQueueUntil] = useState(0);
  const [clock, setClock] = useState(Date.now());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialSection, setSettingsInitialSection] = useState('hover');
  const [isNotchHidden, setIsNotchHidden] = useState(false);
  const notchRef = useRef(null);

  const accent = getAccent(accentTheme);
  const greeting = getNotchGreeting(displayName);
  const verticalDock = dockEdge === 'left' || dockEdge === 'right';
  const floating = stage !== 'full' && dockEdge === 'top' && floatingIsland;
  const attached = false;
  const compactDimensions = verticalDock
    ? ({ micro: [34, stage === 'hovered' ? 145 : 100], compact: [40, 200], standard: [42, 280], expansive: [44, 410] }[sizePreset] || [42, 280])
    : ({ micro: [120, 28], compact: [230, 32], standard: [420, 40], expansive: [700, 44] }[sizePreset] || [420, 40]);
  const fullWidth = typeof window !== 'undefined' ? Math.min(940, window.innerWidth - 32) : 940;
  const targetWidth = stage === 'full'
    ? fullWidth
    : verticalDock
      ? compactDimensions[0] + (stage === 'hovered' ? (sizePreset === 'expansive' ? 10 : sizePreset === 'micro' ? 4 : 8) : 0)
      : stage === 'hovered'
        ? ({ micro: 180, compact: 285, standard: 470, expansive: 820 }[sizePreset] || 470)
        : compactDimensions[0];
  const targetHeight = stage === 'full' ? (isSettingsOpen ? 510 : (TAB_HEIGHTS[activeTab] || 600)) : compactDimensions[1];
  const borderRadius = stage === 'full' ? 26 : verticalDock ? 22 : 20;

  const nowDate = new Date(clock);
  const clockHours = String(nowDate.getHours()).padStart(2, '0');
  const clockMinutes = String(nowDate.getMinutes()).padStart(2, '0');
  const clockText = `${clockHours}:${clockMinutes}`;
  const cpuVal = `${Math.round(telemetry.cpu_percent || 0)}%`;
  const memGbNum = systemMemoryGb != null ? systemMemoryGb : (telemetry.ram_mb || 0) / 1024;
  const memShortVal = memGbNum.toFixed(1);
  const memFullVal = `${memShortVal}GB`;
  const batVal = `${telemetry.battery_percent || 0}%`;

  const hoverValues = {
    cpu: `CPU ${cpuVal}`,
    memory: `MEM ${memFullVal}`,
    battery: `BAT ${batVal}`,
    network: 'NET WI-FI',
    clock: clockText,
  };
  const microMetricKey = hoverDetails[0] || 'cpu';
  const microMetric = {
    cpu: { tag: 'CPU', val: cpuVal, full: `CPU ${cpuVal}` },
    memory: { tag: 'MEM', val: memShortVal, full: `MEM ${memFullVal}` },
    battery: { tag: 'BAT', val: batVal, full: `BAT ${batVal}` },
    network: { tag: 'NET', val: 'WI-FI', full: 'NET WI-FI' },
    clock: { tag: 'CLK', val: clockText, full: clockText },
  }[microMetricKey] || { tag: 'CPU', val: cpuVal, full: `CPU ${cpuVal}` };

  const metricColumns = [
    { tag: 'CPU', shortVal: cpuVal, fullVal: cpuVal, color: 'text-ollumi-gold', icon: Cpu },
    { tag: 'MEM', shortVal: memShortVal, fullVal: memFullVal, color: 'text-blue-400', icon: MemoryStick },
    { tag: 'BAT', shortVal: batVal, fullVal: batVal, color: 'text-emerald-400', icon: BatteryCharging },
    { tag: 'NET', shortVal: 'WI-FI', fullVal: 'WI-FI', color: 'text-sky-400', icon: Radio },
  ];
  const visibleCount = sizePreset === 'compact' ? 2 : sizePreset === 'standard' ? 3 : 4;
  const activeMetrics = metricColumns.slice(0, visibleCount);
  const clipboardQueueVisible = clipboardQueueUntil > clock && recentClipboardQueue.length > 0;
  const changeStage = (nextStage) => setStage(nextStage);

  useEffect(() => writePreference('ollumi-v2-accent-theme', accentTheme), [accentTheme]);
  useEffect(() => writePreference('ollumi-v2-surface-mode', surfaceMode), [surfaceMode]);
  useEffect(() => writePreference('ollumi-v2-dock-edge', dockEdge), [dockEdge]);
  useEffect(() => writePreference('ollumi-v2-size-preset', sizePreset), [sizePreset]);
  useEffect(() => writePreference('ollumi-v2-floating-island', String(floatingIsland)), [floatingIsland]);
  useEffect(() => writePreference('ollumi-hover-details', JSON.stringify(hoverDetails)), [hoverDetails]);
  useEffect(() => writePreference('ollumi-display-name', displayName.trim()), [displayName]);

  useEffect(() => {
    const updateTelemetry = async () => {
      const [next, stats] = await Promise.all([
        invokeTauri('get_telemetry'),
        invokeTauri('get_system_stats'),
      ]);
      if (next) setTelemetry(next);
      if (stats && Number.isFinite(stats.memoryUsedBytes)) {
        setSystemMemoryGb(stats.memoryUsedBytes / (1024 ** 3));
      }
    };
    updateTelemetry();
    const timer = window.setInterval(updateTelemetry, 3000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const refreshQueue = async (copiedNow = false) => {
      const history = await invokeTauri('clipboard_list_items');
      if (!Array.isArray(history)) return;
      const recent = history.filter((item) => Date.now() / 1000 - item.copiedAt < 60).slice(-5);
      setRecentClipboardQueue(recent);
      if (copiedNow) setClipboardQueueUntil(Date.now() + 60_000);
      else if (recent.length) setClipboardQueueUntil(recent[recent.length - 1].copiedAt * 1000 + 60_000);
    };
    refreshQueue();
    const unlisten = listenOllumiEvent('ollumi-clipboard-history-updated', () => refreshQueue(true));
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => { unlisten(); window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    const openShelf = () => { setActiveTab('shelf'); changeStage('full'); };
    const unlistenScreenshot = listenOllumiEvent('ollumi-screenshot-added', openShelf);
    const unlistenDrop = listenOllumiEvent('ollumi-shelf-drag-enter', openShelf);
    return () => { unlistenScreenshot(); unlistenDrop(); };
  }, []);

  useEffect(() => {
    invokeTauri('set_clipboard_focus_mode', { enabled: activeTab === 'clipboard' });
    return () => invokeTauri('set_clipboard_focus_mode', { enabled: false });
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'shelf') return undefined;
    const importClipboardFiles = async (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'v') return;
      try {
        const count = await invokeTauriStrict('shelf_import_clipboard_files');
        if (count > 0) dispatchOllumiEvent('ollumi-shelf-files-dropped', { count });
      } catch (error) { dispatchOllumiEvent('ollumi-shelf-drop-error', error?.message || String(error)); }
    };
    window.addEventListener('keydown', importClipboardFiles);
    return () => window.removeEventListener('keydown', importClipboardFiles);
  }, [activeTab]);

  useEffect(() => {
    if (!settingsRequest) return;
    setSettingsInitialSection(settingsRequest.section || 'hover');
    setIsSettingsOpen(true);
    changeStage('full');
    onSettingsRequestHandled?.();
  }, [settingsRequest, onSettingsRequestHandled]);

  useLayoutEffect(() => {
    invokeTauri('update_notch_stage', { stage, width: targetWidth, height: targetHeight, edge: dockEdge, attached, floating });
  }, [stage, targetWidth, targetHeight, dockEdge, attached, floating]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'h') {
        event.preventDefault();
        setIsNotchHidden((hidden) => { invokeTauri('toggle_notch_visibility'); return !hidden; });
      }
      if (event.key === 'Escape') {
        if (isSettingsOpen) setIsSettingsOpen(false);
        else if (stage === 'full') changeStage('idle');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSettingsOpen, stage]);

  useEffect(() => {
    const onClickOutside = (event) => {
      if (stage === 'full' && !isSettingsOpen && notchRef.current && !notchRef.current.contains(event.target)) changeStage('idle');
    };
    const onBlur = () => {
      if (activeTab === 'clipboard') invokeTauri('set_clipboard_focus_mode', { enabled: true });
      if (stage === 'full' && !isSettingsOpen) changeStage('idle');
    };
    window.addEventListener('mousedown', onClickOutside);
    window.addEventListener('blur', onBlur);
    return () => { window.removeEventListener('mousedown', onClickOutside); window.removeEventListener('blur', onBlur); };
  }, [activeTab, isSettingsOpen, stage]);

  const renderActiveTab = () => {
    const tabProps = { accent, onCollapse: () => changeStage('idle') };
    switch (activeTab) {
      case 'overview': return <OverviewTab accent={accent} displayName={displayName} onNavigate={setActiveTab} />;
      case 'shelf': return <ShelfTab {...tabProps} pendingScreenshot={pendingScreenshot} onClearPendingScreenshot={onClearPendingScreenshot} />;
      case 'stats': return <StatsTab {...tabProps} telemetry={telemetry} />;
      case 'clipboard': return <ClipboardTab {...tabProps} />;
      case 'apps': return <AppsTab {...tabProps} />;
      case 'wallpaper': return <WallpaperTab {...tabProps} activeIndex={wallpaperIndex} onSelectWallpaper={onSelectWallpaper} />;
      case 'controls': return <ControlsTab {...tabProps} />;
      case 'power': return <PowerTab {...tabProps} />;
      default: return null;
    }
  };

  const dockPosition = dockEdge === 'bottom'
    ? { bottom: 12, left: '50%', transform: 'translateX(-50%)' }
    : dockEdge === 'left'
      ? { left: stage === 'full' ? 16 : 12, top: '50%', transform: 'translateY(-50%)' }
      : dockEdge === 'right'
        ? { right: stage === 'full' ? 16 : 12, top: '50%', transform: 'translateY(-50%)' }
        : { top: stage === 'full' ? 12 : (floatingIsland ? 44 : 10), left: '50%', transform: 'translateX(-50%)' };
  const ExpandIcon = dockEdge === 'bottom' ? ChevronUp : dockEdge === 'left' ? ChevronRight : dockEdge === 'right' ? ChevronLeft : ChevronDown;
  const CollapseIcon = dockEdge === 'bottom' ? ChevronDown : dockEdge === 'left' ? ChevronLeft : dockEdge === 'right' ? ChevronRight : ChevronUp;

  if (isNotchHidden) {
    return <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
      <button type="button" onClick={() => { setIsNotchHidden(false); invokeTauri('toggle_notch_visibility'); }} className="pointer-events-auto mt-2 rounded-full border border-white/10 bg-[#111216]/95 px-4 py-1.5 text-[11px] text-slate-200 shadow-2xl backdrop-blur-xl">
        Ollumi is hidden · press Ctrl+Shift+H to restore
      </button>
    </div>;
  }

  return <div className="fixed inset-0 z-50 pointer-events-none">
    <motion.div
      ref={notchRef}
      animate={{ width: targetWidth, height: targetHeight, borderRadius }}
      transition={TRANSITION}
      onMouseEnter={() => stage === 'idle' && changeStage('hovered')}
      onMouseLeave={() => stage === 'hovered' && changeStage('idle')}
      onClick={() => stage !== 'full' && changeStage('full')}
      style={{ ...dockPosition, '--accent-color': accent.primary, '--accent-rgb': accent.rgb, '--accent-glow': accent.borderAlpha, '--accent-muted': accent.bgAlpha, background: surfaceMode === 'glass' ? 'rgba(16, 17, 21, 0.92)' : '#101114' }}
      className={`pointer-events-auto fixed flex flex-col overflow-hidden border border-white/[0.08] shadow-glow-card backdrop-blur-3xl ${stage !== 'full' ? 'cursor-pointer' : ''}`}
    >
      <div className="pointer-events-none absolute inset-x-16 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, var(--accent-color), transparent)', opacity: 0.72 }} />

      <div className={`absolute inset-0 ${verticalDock ? 'flex flex-col items-center justify-between py-3 px-1 text-xs' : `flex items-center justify-between text-xs ${sizePreset === 'expansive' ? 'px-6' : 'px-3.5'}`} transition-opacity duration-150 ${stage === 'full' ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
        {verticalDock ? (
          <>
            {/* Top: Status dot & Stacked Vertical Time */}
            <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm" />
              <div className="flex flex-col items-center leading-none font-mono text-[11px] font-bold text-white tracking-tight mt-0.5">
                <span>{clockHours}</span>
                <span className="text-[7px] leading-none my-0.5" style={{ color: 'var(--accent-color)' }}>•</span>
                <span>{clockMinutes}</span>
              </div>
            </div>

            {/* Middle: Telemetry scaled by sizePreset & hover */}
            <div className="flex flex-col items-center my-auto w-full text-center">
              {sizePreset === 'micro' ? (
                stage === 'hovered' && (
                  <div className="flex flex-col items-center leading-none font-mono py-1" style={{ color: 'var(--accent-color)' }}>
                    <span className="text-[8px] uppercase text-slate-400 tracking-wider">{microMetric.tag}</span>
                    <span className="text-[10.5px] font-bold mt-1">{microMetric.val}</span>
                  </div>
                )
              ) : stage === 'hovered' ? (
                <div className={`flex flex-col items-center my-auto ${sizePreset === 'expansive' ? 'gap-3.5' : sizePreset === 'standard' ? 'gap-2.5' : 'gap-2'}`}>
                  {activeMetrics.map((item) => {
                    const MetricIcon = item.icon;
                    return (
                      <div key={item.tag} className="flex flex-col items-center leading-none font-mono">
                        <div className="flex items-center gap-1 text-slate-400 mb-0.5">
                          {sizePreset !== 'compact' && <MetricIcon className="w-2.5 h-2.5 text-slate-400 shrink-0" />}
                          <span className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">{item.tag}</span>
                        </div>
                        <span className={`font-bold tracking-tight ${sizePreset === 'expansive' ? 'text-[11px]' : 'text-[10px]'} ${item.color}`}>{item.fullVal}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={`flex flex-col items-center my-auto font-mono font-bold ${sizePreset === 'expansive' ? 'gap-5 text-[11px]' : sizePreset === 'standard' ? 'gap-4 text-[10.5px]' : 'gap-1.5 text-[10px]'}`}>
                  {activeMetrics.map((item) => (
                    <span key={item.tag} className={item.color}>{item.shortVal}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom: Audio indicator (expansive) + Inward Expand Chevron */}
            <div className="flex flex-col items-center gap-2 shrink-0 pb-0.5">
              {sizePreset === 'expansive' && (
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-white/5 border border-white/10">
                  <Activity className="w-3.5 h-3.5 text-pink-400" />
                </div>
              )}
              <div className="shrink-0 text-slate-400">
                <ExpandIcon className="w-3 h-3" />
              </div>
            </div>
          </>
        ) : sizePreset === 'micro' ? (
          <div className="flex items-center justify-between w-full font-mono text-[11px] font-bold">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm" />
              <span className="text-white">{clockText}</span>
            </div>
            {stage === 'hovered' && (
              <span className="text-[10px] font-mono font-semibold" style={{ color: 'var(--accent-color)' }}>
                {microMetric.full}
              </span>
            )}
            <div className="flex items-center text-slate-400 ml-1 shrink-0">
              <ExpandIcon className="w-3 h-3" />
            </div>
          </div>
        ) : sizePreset === 'compact' ? (
          <div className="flex items-center justify-between w-full font-mono">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm" />
              <span className="text-white font-semibold text-[11px]">{clockText}</span>
            </div>
            {stage === 'hovered' ? (
              <div className="flex items-center gap-2 text-xs font-medium">
                {activeMetrics.map((item, i) => (
                  <React.Fragment key={item.tag}>
                    {i > 0 && <span className="text-slate-600">•</span>}
                    <span className={item.color}>
                      <span className="text-[10px] text-slate-400 mr-1">{item.tag}</span>
                      {item.fullVal}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[11px] font-bold">
                {activeMetrics.map((item, i) => (
                  <React.Fragment key={item.tag}>
                    {i > 0 && <span className="text-slate-600">•</span>}
                    <span className={item.color}>{item.shortVal}</span>
                  </React.Fragment>
                ))}
              </div>
            )}
            <div className="flex items-center text-slate-400 ml-1.5 shrink-0">
              <ExpandIcon className="w-3 h-3" />
            </div>
          </div>
        ) : sizePreset === 'standard' ? (
          <>
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm" />
              <span className="font-mono text-white text-xs font-semibold tracking-tight">{clockText}</span>
              {stage === 'idle' && (
                <div className="flex items-center gap-1.5 pl-1.5 border-l border-white/10 text-slate-300 text-[11px] truncate max-w-[170px]">
                  <span className="text-xs">{greeting.emoji}</span>
                  <span className="truncate">{greeting.phrase}</span>
                </div>
              )}
            </div>
            <div className="flex items-center font-mono shrink-0">
              {stage === 'hovered' ? (
                <div className="flex items-center gap-2.5 text-[11px]">
                  {activeMetrics.map((item, i) => (
                    <React.Fragment key={item.tag}>
                      {i > 0 && <span className="text-slate-600">•</span>}
                      <span className={`${item.color} font-semibold`}>
                        <span className="text-[9px] text-slate-400 mr-1">{item.tag}</span>
                        {item.fullVal}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[11px] font-bold">
                  {activeMetrics.map((item, i) => (
                    <React.Fragment key={item.tag}>
                      {i > 0 && <span className="text-slate-600">•</span>}
                      <span className={item.color}>{item.shortVal}</span>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center text-slate-400 shrink-0">
              <ExpandIcon className="w-3 h-3" />
            </div>
          </>
        ) : (
          /* EXPANSIVE PRESET */
          <>
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm" />
                <span className="font-mono text-white text-xs font-semibold tracking-tight">{clockText}</span>
              </div>
              <div className="flex items-center gap-1.5 pl-2 border-l border-white/10 text-xs text-slate-300 font-medium truncate max-w-[200px]">
                <span>{greeting.emoji}</span>
                <span className="truncate">{greeting.text}</span>
              </div>
            </div>

            <div className="flex items-center font-mono shrink-0">
              {stage === 'hovered' ? (
                <div className="flex items-center gap-3 text-[11px]">
                  {activeMetrics.map((item, i) => {
                    const MetricIcon = item.icon;
                    return (
                      <React.Fragment key={item.tag}>
                        {i > 0 && <span className="text-slate-600">•</span>}
                        <div className={`flex items-center gap-1 ${item.color} font-semibold`}>
                          <MetricIcon className="w-3 h-3 shrink-0" />
                          <span className="text-[9px] text-slate-400">{item.tag}</span>
                          <span>{item.fullVal}</span>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2.5 text-[11px] font-bold">
                  {activeMetrics.map((item, i) => (
                    <React.Fragment key={item.tag}>
                      {i > 0 && <span className="text-slate-600">•</span>}
                      <span className={item.color}>{item.shortVal}</span>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>

            <div className={`flex items-center gap-2 shrink-0 transition-all ${stage === 'hovered' ? 'ml-4' : 'ml-2'}`}>
              {clipboardQueueVisible ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-[11px] font-medium" style={{ color: 'var(--accent-color)' }}>
                  <Clipboard className="w-3.5 h-3.5" />
                  <span>{recentClipboardQueue.length} copied</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-200 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Ready</span>
                </div>
              )}
              <div className="flex items-center text-slate-400 pr-1 shrink-0">
                <ExpandIcon className="w-3 h-3" />
              </div>
            </div>
          </>
        )}
      </div>

      <div className={`flex h-full flex-col p-4 transition-opacity duration-200 ${stage === 'full' ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        <header className="flex shrink-0 items-center gap-3 border-b border-white/[0.07] pb-3">
          <div className="flex shrink-0 items-center gap-1.5"><span className="flex h-7 w-7 items-center justify-center rounded-lg border" style={{ color: 'var(--accent-color)', backgroundColor: 'var(--accent-muted)', borderColor: 'var(--accent-glow)' }}><Flame className="h-4 w-4 fill-current" /></span><span className="text-xs font-bold uppercase tracking-[0.12em] text-white">Ollumi</span><sup className="-ml-1 self-start text-[8px] font-bold" style={{ color: 'var(--accent-color)' }}>V2</sup></div>
          <nav className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" aria-label="Ollumi sections">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return <button key={id} type="button" onClick={(event) => { event.stopPropagation(); setActiveTab(id); }} className={`relative flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs transition-colors ${active ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'}`}><Icon className="h-3.5 w-3.5" /><span>{label}</span>{active && <motion.span layoutId="v2-active-tab" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full" style={{ backgroundColor: 'var(--accent-color)', boxShadow: '0 0 10px var(--accent-glow)' }} />}</button>;
            })}
          </nav>
          <div className="flex shrink-0 items-center gap-1.5"><button type="button" onClick={(event) => { event.stopPropagation(); setIsLayoutOpen((open) => !open); }} title="Dock layout" className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"><SlidersHorizontal className="h-3.5 w-3.5" /></button><button type="button" onClick={(event) => { event.stopPropagation(); setSettingsInitialSection('hover'); setIsSettingsOpen(true); }} title="Preferences" className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"><Settings className="h-3.5 w-3.5" /></button><button type="button" onClick={(event) => { event.stopPropagation(); changeStage('idle'); }} title="Collapse" className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"><CollapseIcon className="h-3.5 w-3.5" /></button></div>
        </header>
        {isLayoutOpen && <div className="absolute right-4 top-14 z-30 w-64 rounded-2xl border border-white/10 bg-[#151619]/[0.98] p-3 shadow-2xl backdrop-blur-3xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Dock position</p><div className="mt-2 grid grid-cols-4 gap-1">{['top', 'bottom', 'left', 'right'].map((edge) => <button key={edge} type="button" onClick={() => setDockEdge(edge)} className={`rounded-lg py-1.5 text-[10px] capitalize ${dockEdge === edge ? 'text-black' : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'}`} style={dockEdge === edge ? { backgroundColor: accent.primary } : {}}>{edge}</button>)}</div>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Notch scale</p><div className="mt-2 grid grid-cols-4 gap-1">{['micro', 'compact', 'standard', 'expansive'].map((size) => <button key={size} type="button" onClick={() => setSizePreset(size)} className={`rounded-lg py-1.5 text-[9px] capitalize ${sizePreset === size ? 'text-black' : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'}`} style={sizePreset === size ? { backgroundColor: accent.primary } : {}}>{size}</button>)}</div>
          {dockEdge === 'top' && <button type="button" onClick={() => setFloatingIsland((value) => !value)} className={`mt-3 w-full rounded-xl border px-2.5 py-2 text-left text-[10px] ${floatingIsland ? 'border-transparent text-black' : 'border-white/10 bg-white/[0.04] text-slate-300'}`} style={floatingIsland ? { backgroundColor: accent.primary } : {}}><span className="font-semibold">Floating island</span><span className="ml-1 text-white/70">{floatingIsland ? '44px below the bezel' : 'attached to the bezel'}</span></button>}
        </div>}
        {clipboardQueueVisible && <div className="mt-2 flex shrink-0 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.035] px-3 py-1.5 text-[10px] text-slate-300"><Clipboard className="h-3.5 w-3.5" style={{ color: 'var(--accent-color)' }} /><span className="font-semibold">Recent copy queue</span><span className="min-w-0 flex-1 truncate text-slate-400">{recentClipboardQueue.map((item) => item.kind === 'image' ? 'Image' : item.preview).join(' · ')}</span><span className="font-mono text-slate-500">{Math.max(1, Math.ceil((clipboardQueueUntil - clock) / 1000))}s</span></div>}
        <main className="min-h-0 flex-1 overflow-hidden pt-3">{renderActiveTab()}</main>
        <div className="mt-2 flex shrink-0 justify-center"><div className="h-1 w-12 rounded-full bg-white/15" /></div>
      </div>
    </motion.div>
    <AnimatePresence>{isSettingsOpen && <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} accent={accent} theme={accentTheme} onThemeChange={setAccentTheme} surfaceMode={surfaceMode} onSurfaceModeChange={setSurfaceMode} hoverDetails={hoverDetails} onHoverDetailsChange={setHoverDetails} displayName={displayName} onDisplayNameChange={setDisplayName} onReset={() => { setAccentTheme('gold'); setSurfaceMode('glass'); setHoverDetails(['cpu', 'memory']); setDisplayName(''); setDockEdge('top'); setSizePreset('standard'); setFloatingIsland(false); }} initialSection={settingsInitialSection} />}</AnimatePresence>
  </div>;
}
