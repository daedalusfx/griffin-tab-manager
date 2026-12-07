import { useBrowserViewStore } from './useBrowserViewStore'

export interface ViewBounds {
  x: number
  y: number
  width: number
  height: number
}

export interface WindowInitInfo {
  width: number
  height: number
  minimizable: boolean
  maximizable: boolean
  platform: string
}

export interface BrowserConveyorWindowApi {
  windowInit: () => Promise<WindowInitInfo>
  windowIsMinimizable: () => Promise<boolean>
  windowIsMaximizable: () => Promise<boolean>
  windowMinimize: () => Promise<void>
  windowMaximize: () => Promise<void>
  windowClose: () => Promise<void>
  windowMaximizeToggle: () => Promise<void>
  webUndo: () => Promise<void>
  webRedo: () => Promise<void>
  webCut: () => Promise<void>
  webCopy: () => Promise<void>
  webPaste: () => Promise<void>
  webDelete: () => Promise<void>
  webSelectAll: () => Promise<void>
  webReload: () => Promise<void>
  webForceReload: () => Promise<void>
  webToggleDevtools: () => Promise<void>
  webActualSize: () => Promise<void>
  webZoomIn: () => Promise<void>
  webZoomOut: () => Promise<void>
  webToggleFullscreen: () => Promise<void>
  webOpenUrl: (url: string) => Promise<void>
  viewCreate: (tabId: string, url: string) => Promise<void>
  viewSetActive: (tabId: string | null) => Promise<void>
  viewDestroy: (tabId: string) => Promise<void>
  viewHide: (tabId: string) => Promise<void>
  viewSetBounds: (tabId: string, bounds: ViewBounds) => Promise<void>
  viewReload: (tabId: string) => Promise<void>
  invoke: (channel: string, ...args: unknown[]) => Promise<unknown>
}

export interface BrowserConveyorAppApi {
  version: () => Promise<string>
}

export interface BrowserConveyorApi {
  app: BrowserConveyorAppApi
  window: BrowserConveyorWindowApi
}

export const isElectronRuntime = (): boolean =>
  typeof window !== 'undefined' && typeof (window as unknown as { conveyor?: unknown }).conveyor !== 'undefined'

const browserConveyor: BrowserConveyorApi = {
  app: {
    version: async () => '12.0.0-web',
  },
  window: {
    windowInit: async () => ({
      width: typeof window !== 'undefined' ? window.innerWidth : 1280,
      height: typeof window !== 'undefined' ? window.innerHeight : 800,
      minimizable: false,
      maximizable: false,
      platform: 'web',
    }),
    windowIsMinimizable: async () => false,
    windowIsMaximizable: async () => false,
    windowMinimize: async () => {},
    windowMaximize: async () => {},
    windowClose: async () => {},
    windowMaximizeToggle: async () => {},
    webUndo: async () => {},
    webRedo: async () => {},
    webCut: async () => {},
    webCopy: async () => {},
    webPaste: async () => {},
    webDelete: async () => {},
    webSelectAll: async () => {},
    webReload: async () => {
      window.location.reload()
    },
    webForceReload: async () => {
      window.location.reload()
    },
    webToggleDevtools: async () => {},
    webActualSize: async () => {},
    webZoomIn: async () => {},
    webZoomOut: async () => {},
    webToggleFullscreen: async () => {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await document.documentElement.requestFullscreen()
      }
    },
    webOpenUrl: async () => {},
    viewCreate: async (tabId: string, url: string) => {
      useBrowserViewStore.getState().createView(tabId, url)
    },
    viewSetActive: async (tabId: string | null) => {
      useBrowserViewStore.getState().setActiveView(tabId)
    },
    viewDestroy: async (tabId: string) => {
      useBrowserViewStore.getState().destroyView(tabId)
    },
    viewHide: async () => {},
    viewSetBounds: async () => {},
    viewReload: async (tabId: string) => {
      useBrowserViewStore.getState().reloadView(tabId)
    },
    invoke: async () => undefined,
  },
}

type ConveyorKey = keyof BrowserConveyorApi

export const useConveyor = <T extends ConveyorKey | undefined = undefined>(
  key?: T
): T extends ConveyorKey ? BrowserConveyorApi[T] : BrowserConveyorApi => {
  const conveyor = isElectronRuntime()
    ? ((window as unknown as { conveyor: BrowserConveyorApi }).conveyor)
    : browserConveyor

  if (key) {
    return conveyor[key] as any
  }

  return conveyor as any
}
