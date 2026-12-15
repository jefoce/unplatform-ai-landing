/**
 * Minimal types for app-only packages the vendored snapshot references.
 * The landing never imports these modules at runtime.
 */

declare module 'swr' {
  export interface SWRConfiguration<T> {
    revalidateOnFocus?: boolean
    refreshInterval?: number | ((latest: T | undefined) => number)
  }

  export interface SWRResponse<T> {
    data: T | undefined
    error: unknown
    isLoading: boolean
    isValidating: boolean
    mutate: (...args: unknown[]) => Promise<unknown>
  }

  export default function useSWR<T>(
    key: unknown,
    fetcher?: (...args: unknown[]) => Promise<T>,
    config?: SWRConfiguration<T>,
  ): SWRResponse<T>

  export function useSWRConfig(): {
    mutate: (key: unknown, ...args: unknown[]) => Promise<unknown>
  }

  export function mutate(key: unknown, ...args: unknown[]): Promise<unknown>
}

declare module 'swr/infinite' {
  export type SWRInfiniteKeyedMutator<Data> = (
    data?: Data | ((current?: Data) => Data),
    opts?: { revalidate?: boolean },
  ) => Promise<Data | undefined>
}

declare module 'zustand' {
  export interface StoreApi<T> {
    getState: () => T
    setState: (partial: Partial<T> | ((state: T) => Partial<T>)) => void
    subscribe: <U>(
      selector: (state: T) => U,
      listener: (state: U, previous: U) => void,
      options?: { equalityFn?: (left: U, right: U) => boolean; fireImmediately?: boolean },
    ) => () => void
  }

  export type StateCreator<T> = (
    set: StoreApi<T>['setState'],
    get: StoreApi<T>['getState'],
  ) => T

  export type UseBoundStore<T> = {
    (): T
    <U>(selector: (state: T) => U): U
  } & StoreApi<T>

  export function create<T>(): (creator: StateCreator<T>) => UseBoundStore<T>
  export function create<T>(creator: StateCreator<T>): UseBoundStore<T>
}

declare module 'zustand/middleware' {
  import type { StateCreator } from 'zustand'

  export function subscribeWithSelector<T>(creator: StateCreator<T>): StateCreator<T>
}

declare module 'sonner' {
  interface Toast {
    (message: string): void
    success: (message: string) => void
    error: (message: string) => void
    info: (message: string) => void
  }

  export const toast: Toast
}

declare module '@tauri-apps/api/core' {
  export type InvokeArgs = Record<string, unknown>

  export function invoke<T>(command: string, args?: InvokeArgs): Promise<T>

  export class Channel<T> {
    onmessage?: (message: T) => void
  }
}

declare module '@tauri-apps/api/path' {
  export function resolveResource(name: string): Promise<string>
}

declare module '@tauri-apps/api/webview' {
  export type DragDropEvent =
    | { payload: { type: 'leave' } }
    | { payload: { type: 'over'; position: { x: number; y: number } } }
    | {
        payload: { type: 'drop'; position: { x: number; y: number }; paths: string[] }
      }

  export function getCurrentWebview(): {
    onDragDropEvent: (handler: (event: DragDropEvent) => void) => Promise<() => void>
  }
}

declare module '@tauri-apps/plugin-dialog' {
  export function open(options: {
    multiple?: boolean
    directory?: boolean
    filters?: { name: string; extensions: string[] }[]
  }): Promise<string | string[] | null>
}

declare module '@tauri-apps/plugin-notification' {
  export function isPermissionGranted(): Promise<boolean>
  export function requestPermission(): Promise<'granted' | 'denied' | 'default'>
  export function sendNotification(options: { title: string; body?: string }): void
}

declare module '@tauri-apps/plugin-opener' {
  export function openPath(path: string): Promise<void>
  export function openUrl(url: string): Promise<void>
}
