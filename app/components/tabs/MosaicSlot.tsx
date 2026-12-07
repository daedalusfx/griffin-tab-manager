import { isElectronRuntime, useConveyor } from '@/app/hooks/use-conveyor'
import { getWebEmbedUrl, useBrowserViewStore } from '@/app/hooks/useBrowserViewStore'
import { useTabStore } from '@/app/hooks/useTabStore'
import { debounce } from 'lodash-es'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import useResizeObserver from 'use-resize-observer'

interface MosaicSlotProps {
  chartId: string
  url: string
  title: string
}

export const MosaicSlot = ({ chartId, url, title }: MosaicSlotProps) => {
  const { viewCreate, viewSetBounds, viewHide } = useConveyor('window')
  const touchTab = useTabStore((state) => state.touchTab)
  const viewState = useBrowserViewStore((state) => state.views[chartId])
  const slotRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const isElectron = isElectronRuntime()
  const { t } = useTranslation()

  useEffect(() => {
    touchTab(chartId)

    const intervalId = setInterval(() => {
      touchTab(chartId)
    }, 60 * 1000)

    return () => clearInterval(intervalId)
  }, [chartId, touchTab])

  useEffect(() => {
    let mounted = true

    const initView = async () => {
      await viewCreate(chartId, url)
      if (mounted) setIsLoaded(true)
    }

    initView()

    return () => {
      mounted = false
      viewHide(chartId)
    }
  }, [chartId, url, viewCreate, viewHide])

  const handleResize = useMemo(
    () =>
      debounce((width: number, height: number, x: number, y: number) => {
        if (width > 0 && height > 0) {
          viewSetBounds(chartId, {
            x: Math.round(x),
            y: Math.round(y),
            width: Math.round(width),
            height: Math.round(height),
          })
        }
      }, 300),
    [chartId, viewSetBounds]
  )

  useResizeObserver({
    ref: slotRef,
    onResize: ({ width, height }) => {
      if (slotRef.current && width && height) {
        const rect = slotRef.current.getBoundingClientRect()
        handleResize(width, height, rect.x, rect.y)
      }
    },
  })

  return (
    <div ref={slotRef} className="w-full h-full bg-background relative overflow-hidden">
      {!isLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-card/50 z-10">
          <span className="loading-spinner mb-2" />
          <span className="text-xs">{t('common.loading')}</span>
        </div>
      )}
      {!isElectron && isLoaded && (
        <iframe
          key={`${chartId}-${viewState?.reloadKey ?? 0}`}
          src={getWebEmbedUrl(url)}
          title={title}
          className="w-full h-full border-0 bg-background"
          allow="clipboard-read; clipboard-write; fullscreen"
        />
      )}
    </div>
  )
}