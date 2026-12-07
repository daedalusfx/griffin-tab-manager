import { Tab } from '@/app/hooks/useTabStore'
import { getWebEmbedUrl, useBrowserViewStore } from '@/app/hooks/useBrowserViewStore'
import { isElectronRuntime, useConveyor } from '@/app/hooks/use-conveyor'
import { AnimatePresence, motion } from 'framer-motion'
import { RefreshCwIcon } from 'lucide-react'
import React from 'react'
import { useTranslation } from 'react-i18next'

interface TabContentProps {
  activeTabs: Tab[]
  activeTabId: string | null
}

const contentVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
}

export const TabContent = ({ activeTabs, activeTabId }: TabContentProps) => {
  const { t } = useTranslation()
  const views = useBrowserViewStore((state) => state.views)
  const { viewCreate } = useConveyor('window')
  const isElectron = isElectronRuntime()

  const normalTabs = activeTabs.filter((tab) => tab.type !== 'multiview' && tab.type !== 'settings')
  const activeTab = activeTabs.find((tab) => tab.id === activeTabId)
  const activeView = activeTabId ? views[activeTabId] : undefined

  return (
    <main className="tab-content">
      <AnimatePresence mode="wait">
        {activeTabs.length === 0 ? (
          <motion.div
            key="welcome"
            className="welcome-message"
            variants={contentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <h1 className="text-3xl font-bold">{t('tabs.welcome')}</h1>
            <p className="mt-4 text-muted-foreground">{t('tabs.welcome_desc')}</p>
          </motion.div>
        ) : isElectron ? (
          <div className="webview-placeholder"></div>
        ) : (
          <div className="webview-placeholder relative w-full h-full">
            {normalTabs.map((tab) => {
              const view = views[tab.id]
              if (!view || view.hibernated) return null
              const isCurrent = tab.id === activeTabId
              return (
                <iframe
                  key={`${tab.id}-${view.reloadKey}`}
                  src={getWebEmbedUrl(view.url)}
                  title={tab.title}
                  className={isCurrent ? 'w-full h-full border-0 block bg-background' : 'hidden'}
                  allow="clipboard-read; clipboard-write; fullscreen"
                />
              )
            })}

            {activeTab && activeView?.hibernated && (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-muted-foreground bg-background">
                <p className="text-sm">{activeTab.title}</p>
                <button
                  type="button"
                  onClick={() => viewCreate(activeTab.id, activeTab.url)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-card text-foreground hover:bg-accent text-sm transition-colors cursor-pointer"
                >
                  <RefreshCwIcon className="w-4 h-4" />
                  {t('context_menu.reload')}
                </button>
              </div>
            )}
          </div>
        )}
      </AnimatePresence>
    </main>
  )
}