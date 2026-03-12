import type { ReactNode } from 'react'

export interface ShowcaseIcon {
  svgContent: string
  text: string
  activeColor?: string
}

export interface ShowcasePanelData {
  title: string
  icons: ShowcaseIcon[]
  graphic: ReactNode
}

export interface ShowcaseDeviceData {
  leftPanel: { title: string; icons: ShowcaseIcon[]; graphic: string }
  rightPanel: { title: string; icons: ShowcaseIcon[]; graphic: string }
}

export type DeviceType = 'ios' | 'android' | 'web'
