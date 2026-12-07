import { Tab } from '@/app/hooks/useTabStore'
import { Reorder, useMotionValue } from 'framer-motion'
import { XIcon } from 'lucide-react'
import React from 'react'
import { useTranslation } from 'react-i18next'

interface TabItemProps {
  tab: Tab
  isActive: boolean
  onSelect: (id: string) => void
  onClose: (id: string) => void 
  onUpdateColor: (id: string, color: string | null) => void
  onOpenColorMenu: (props: { tabId: string; position: { x: number; y: number } }) => void
}

const COLOR_CYCLE: Array<string | null> = ['#3B82F6', '#EAB308', null]

function getNextCycleColor(currentColor?: string | null): string | null {
  const normalized = currentColor || null
  const idx = COLOR_CYCLE.indexOf(normalized)
  if (idx === -1) {
    return '#3B82F6'
  }
  return COLOR_CYCLE[(idx + 1) % COLOR_CYCLE.length]
}

export const TabItem = ({
  tab,
  isActive,
  onSelect,
  onClose,
  onUpdateColor,
  onOpenColorMenu,
}: TabItemProps) => {
  const y = useMotionValue(0)
  const { t } = useTranslation()

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onOpenColorMenu({ tabId: tab.id, position: { x: e.clientX, y: e.clientY } })
  }

  const handleCycleColor = (e: React.MouseEvent) => {
    e.stopPropagation()
    onUpdateColor(tab.id, getNextCycleColor(tab.color))
  }

  const dotStyle: React.CSSProperties = tab.color
    ? {
        backgroundColor: tab.color,
        boxShadow: `0 0 8px ${tab.color}99`,
      }
    : {}

  return (
    <Reorder.Item
      as="li"
      value={tab}
      id={tab.id}
      data-tab-id={tab.id}
      style={{ y }}
      onClick={() => onSelect(tab.id)}
      onContextMenu={handleContextMenu}
      layout
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
      className={`group flex items-center gap-2.5 px-3.5 py-2 rounded-t-xl text-xs cursor-pointer transition-colors shrink-0 border-t border-x select-none whitespace-nowrap ${
        isActive
          ? 'bg-[#090a0d] text-white border-[#2a2f3c]/80 font-semibold shadow-sm'
          : 'bg-[#161920]/50 text-slate-400 border-transparent hover:bg-[#1e222b] hover:text-slate-200'
      }`}
    >
      <button
        type="button"
        onClick={handleCycleColor}
        onPointerDown={(e) => e.stopPropagation()}
        title={t('tab_bar.cycle_color')}
        style={dotStyle}
        className={`w-2.5 h-2.5 rounded-full shrink-0 hover:scale-125 transition-transform cursor-pointer ${
          tab.color ? '' : 'bg-slate-400'
        }`}
      />

      <span className="font-mono ltr-text max-w-[180px] truncate" title={tab.title}>
        {tab.title}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onClose(tab.id)
        }}
        onPointerDown={(e) => e.stopPropagation()}
        title={t('tab_bar.close_tab')}
        className="opacity-40 group-hover:opacity-100 hover:bg-[#2a2f3c] hover:text-rose-400 rounded p-0.5 transition-colors shrink-0 cursor-pointer"
      >
        <XIcon className="w-3 h-3" />
      </button>
    </Reorder.Item>
  )
}