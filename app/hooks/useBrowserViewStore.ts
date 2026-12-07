import { create } from 'zustand'

export interface BrowserViewState {
  url: string
  reloadKey: number
  hibernated: boolean
}

interface BrowserViewStore {
  views: Record<string, BrowserViewState>
  activeViewId: string | null
  createView: (tabId: string, url: string) => void
  setActiveView: (tabId: string | null) => void
  destroyView: (tabId: string) => void
  reloadView: (tabId: string) => void
}

export const useBrowserViewStore = create<BrowserViewStore>((set) => ({
  views: {},
  activeViewId: null,

  createView: (tabId, url) =>
    set((state) => {
      const existing = state.views[tabId]
      if (existing && !existing.hibernated && existing.url === url) {
        return state
      }
      return {
        views: {
          ...state.views,
          [tabId]: {
            url,
            reloadKey: existing ? existing.reloadKey : 0,
            hibernated: false,
          },
        },
      }
    }),

  setActiveView: (tabId) => set({ activeViewId: tabId }),

  destroyView: (tabId) =>
    set((state) => {
      const existing = state.views[tabId]
      if (!existing) return state
      return {
        views: {
          ...state.views,
          [tabId]: {
            ...existing,
            hibernated: true,
          },
        },
        activeViewId: state.activeViewId === tabId ? null : state.activeViewId,
      }
    }),

  reloadView: (tabId) =>
    set((state) => {
      const existing = state.views[tabId]
      if (!existing) return state
      return {
        views: {
          ...state.views,
          [tabId]: {
            ...existing,
            hibernated: false,
            reloadKey: existing.reloadKey + 1,
          },
        },
      }
    }),
}))

/**
 * Converts TradingView chart URLs to their embeddable widget URL in web browsers
 * so they load inside iframes without X-Frame-Options restrictions.
 */
export function getWebEmbedUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl)
    if (
      (parsed.hostname === 'tradingview.com' || parsed.hostname.endsWith('.tradingview.com')) &&
      parsed.pathname.startsWith('/chart')
    ) {
      const symbol = parsed.searchParams.get('symbol') || 'FX:EURUSD'
      const params = new URLSearchParams({
        symbol,
        interval: '60',
        hidesidetoolbar: '0',
        symboledit: '1',
        saveimage: '1',
        toolbarbg: '1e222d',
        studies: '[]',
        theme: 'dark',
        style: '1',
        timezone: 'Etc/UTC',
        withdateranges: '1',
        showpopupbutton: '1',
      })
      return `https://s.tradingview.com/widgetembed/?${params.toString()}`
    }
    return rawUrl
  } catch {
    return rawUrl
  }
}
