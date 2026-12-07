import { Tab } from '@/app/hooks/useTabStore'
import { AnimatePresence, motion, Reorder } from 'framer-motion'
import {
  LayoutGridIcon,
  ListIcon,
  PaintBucketIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  Trash2Icon,
} from 'lucide-react'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TabItem } from './TabItem'

export type ColorFilterValue = 'all' | 'none' | string

interface TabBarProps {
  activeTabs: Tab[]
  isMultiViewActive: boolean
  setActiveTabs: (tabs: Tab[]) => void
  activeTabId: string | null
  onSetActiveId: (id: string) => void
  onDeleteTab: (id: string) => void
  onOpenTrash: () => void
  onOpenChartList: () => void
  trashCount: number
  onUpdateTabColor: (id: string, color: string | null) => void
  onOpenColorMenu: (props: { tabId: string; position: { x: number; y: number } }) => void
  onSortTabs: () => void
  onToggleMultiView: () => void
  onOpenMultiView: () => void
  onOpenSettings: () => void
  onOpenSearch: () => void
  onOpenNewTab: () => void
}

interface ColorFilterOption {
  value: ColorFilterValue
  labelKey: string
  dotColor?: string
  activeClass: string
}

const CORE_FILTERS: ColorFilterOption[] = [
  {
    value: '#3B82F6',
    labelKey: 'tab_bar.filter_blue',
    dotColor: '#3B82F6',
    activeClass: 'bg-blue-500/20 text-blue-300',
  },
  {
    value: '#EAB308',
    labelKey: 'tab_bar.filter_yellow',
    dotColor: '#EAB308',
    activeClass: 'bg-amber-500/20 text-amber-300',
  },
  {
    value: '#22C55E',
    labelKey: 'tab_bar.filter_green',
    dotColor: '#22C55E',
    activeClass: 'bg-emerald-500/20 text-emerald-300',
  },
  {
    value: '#EF4444',
    labelKey: 'tab_bar.filter_red',
    dotColor: '#EF4444',
    activeClass: 'bg-rose-500/20 text-rose-300',
  },
  {
    value: '#A855F7',
    labelKey: 'tab_bar.filter_purple',
    dotColor: '#A855F7',
    activeClass: 'bg-purple-500/20 text-purple-300',
  },
  {
    value: 'none',
    labelKey: 'tab_bar.filter_gray',
    dotColor: '#94a3b8',
    activeClass: 'bg-slate-500/20 text-slate-200',
  },
]

export const TabBar = ({
  activeTabs,
  setActiveTabs,
  activeTabId,
  onSetActiveId,
  onDeleteTab,
  onOpenTrash,
  onOpenChartList,
  trashCount,
  onUpdateTabColor,
  onOpenColorMenu,
  onSortTabs,
  onOpenMultiView,
  onOpenSettings,
  onOpenSearch,
  onOpenNewTab,
}: TabBarProps) => {
  const { t } = useTranslation()
  const [colorFilter, setColorFilter] = useState<ColorFilterValue>('all')
  const tabStripRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = tabStripRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return

      // Convert vertical mouse wheel movement into horizontal tab-strip scrolling
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && e.deltaY !== 0) {
        e.preventDefault()
        const multiplier = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1
        const delta = e.deltaY * multiplier
        const isRtl = getComputedStyle(el).direction === 'rtl'
        el.scrollLeft += isRtl ? -delta : delta
      }
    }

    let isMiddlePanning = false
    let startX = 0
    let startScrollLeft = 0

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 1 || el.scrollWidth <= el.clientWidth) return
      e.preventDefault()
      isMiddlePanning = true
      startX = e.clientX
      startScrollLeft = el.scrollLeft
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isMiddlePanning) return
      const dx = e.clientX - startX
      el.scrollLeft = startScrollLeft - dx
    }

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 1) {
        isMiddlePanning = false
      }
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    el.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      el.removeEventListener('wheel', handleWheel)
      el.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  useEffect(() => {
    if (!activeTabId || !tabStripRef.current) return
    const activeEl = tabStripRef.current.querySelector<HTMLElement>(
      `[data-tab-id="${CSS.escape(activeTabId)}"]`
    )
    activeEl?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' })
  }, [activeTabId])

  const visibleFilterOptions = useMemo(() => {
    const usedColors = new Set(activeTabs.map((tab) => tab.color || 'none'))
    return CORE_FILTERS.filter(
      (opt) =>
        opt.value === '#3B82F6' ||
        opt.value === '#EAB308' ||
        opt.value === 'none' ||
        usedColors.has(opt.value) ||
        colorFilter === opt.value
    )
  }, [activeTabs, colorFilter])

  const filteredTabs = useMemo(() => {
    if (colorFilter === 'all') return activeTabs
    if (colorFilter === 'none') return activeTabs.filter((tab) => !tab.color)
    return activeTabs.filter((tab) => tab.color === colorFilter)
  }, [activeTabs, colorFilter])

  const handleReorder = (reorderedSubset: Tab[]) => {
    if (colorFilter === 'all') {
      setActiveTabs(reorderedSubset)
      return
    }
    const subsetIds = new Set(reorderedSubset.map((t) => t.id))
    let subsetIdx = 0
    const merged = activeTabs.map((tab) =>
      subsetIds.has(tab.id) ? reorderedSubset[subsetIdx++] : tab
    )
    setActiveTabs(merged)
  }

  return (
    <header className="tab-header">
      {/* Tier 1: System Toolbar, Search, Color Status Filters, and Action Icons */}
      <div className="bg-[#161920] border-b border-[#1e222b] px-3 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap min-w-0">
          <button
            type="button"
            onClick={onOpenSearch}
            title={t('tab_bar.search_title')}
            className="flex items-center gap-3 bg-[#090a0d] hover:bg-[#101216] border border-[#2a2f3c]/80 hover:border-blue-500/50 text-slate-400 px-3 py-1.5 rounded-lg text-xs transition-all group w-48 sm:w-64 justify-between cursor-pointer shrink-0"
          >
            <span className="flex items-center gap-2 min-w-0">
              <SearchIcon className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-400 shrink-0" />
              <span className="truncate">{t('tab_bar.quick_search')}</span>
            </span>
            <kbd
              className="font-mono text-[10px] bg-[#1e222b] text-slate-300 px-1.5 py-0.5 rounded border border-[#2a2f3c] shrink-0"
              dir="ltr"
            >
              Ctrl+K
            </kbd>
          </button>

          {/* Color Filter Bar */}
          <div className="hidden md:flex items-center bg-[#090a0d] p-1 rounded-lg border border-[#1e222b] gap-1">
            <button
              type="button"
              onClick={() => setColorFilter('all')}
              className={`px-2 py-1 rounded text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                colorFilter === 'all'
                  ? 'bg-[#2a2f3c] text-white font-medium'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('tab_bar.filter_all')} ({activeTabs.length})
            </button>

            {visibleFilterOptions.map((option) => {
              const isSelected = colorFilter === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setColorFilter(option.value)}
                  className={`px-2 py-1 rounded text-[11px] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected ? option.activeClass : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: option.dotColor }}
                  />
                  <span>{t(option.labelKey as any)}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* System Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            id="chart-list-btn"
            type="button"
            className="tab-icon-btn"
            title={t('sidebar.chart_list')}
            onClick={onOpenChartList}
          >
            <ListIcon className="w-4 h-4" />
          </button>

          <button
            id="trash-btn"
            type="button"
            className="relative tab-icon-btn"
            title={t('tab_bar.deleted_tabs')}
            onClick={onOpenTrash}
          >
            <Trash2Icon className="w-4 h-4" />
            <AnimatePresence>
              {trashCount > 0 && (
                <motion.span
                  className="badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  {trashCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <button
            type="button"
            className="tab-icon-btn"
            title={t('tab_bar.open_multiview')}
            onClick={onOpenMultiView}
          >
            <LayoutGridIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            className="tab-icon-btn"
            title={t('tab_bar.sort_by_color')}
            onClick={onSortTabs}
          >
            <PaintBucketIcon className="w-4 h-4" />
          </button>

          <div className="h-4 w-[1px] bg-[#2a2f3c] mx-1" />

          <button
            type="button"
            className="tab-icon-btn"
            title={t('tab_bar.settings')}
            onClick={onOpenSettings}
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tier 2: Full-Width Tab Strip */}
      <div
        ref={tabStripRef}
        className="bg-[#101216] border-b border-[#1e222b] px-2 pt-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar min-h-[42px]"
      >
        <nav className="flex items-center gap-1 shrink-0">
          <Reorder.Group
            as="ul"
            axis="x"
            values={filteredTabs}
            onReorder={handleReorder}
            className="flex items-center gap-1"
            layoutScroll
          >
            <AnimatePresence initial={false}>
              {filteredTabs.map((tab) => (
                <TabItem
                  key={tab.id}
                  tab={tab}
                  isActive={tab.id === activeTabId}
                  onSelect={onSetActiveId}
                  onUpdateColor={onUpdateTabColor}
                  onOpenColorMenu={onOpenColorMenu}
                  onClose={onDeleteTab}
                />
              ))}
            </AnimatePresence>
          </Reorder.Group>
        </nav>

        {filteredTabs.length === 0 && activeTabs.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-400 whitespace-nowrap">
            <span>{t('tab_bar.no_matching_tabs')}</span>
            <button
              type="button"
              onClick={() => setColorFilter('all')}
              className="text-blue-400 hover:text-blue-300 underline cursor-pointer"
            >
              {t('tab_bar.filter_all')}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onOpenNewTab}
          title={t('tab_bar.new_tab')}
          className="p-1.5 mx-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#1e222b] transition-colors shrink-0 cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}