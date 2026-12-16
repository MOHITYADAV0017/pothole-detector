import { create } from 'zustand'
import type { DetectImageResponse, DetectVideoResponse } from '../services/api'

export type DetectTab = 'image' | 'video'

interface DetectStore {
  /** Currently selected tab — kept here so it also survives page changes. */
  activeTab: DetectTab
  setActiveTab: (tab: DetectTab) => void

  /* Image detection */
  imageFile: File | null
  imagePreviewUrl: string | null
  imageResult: DetectImageResponse | null
  imageProcessing: boolean
  setImageFile: (file: File | null) => void
  setImageProcessing: (processing: boolean) => void
  setImageResult: (result: DetectImageResponse) => void

  /* Video detection */
  videoFile: File | null
  gpsFile: File | null
  videoResult: DetectVideoResponse | null
  videoProcessing: boolean
  setVideoFile: (file: File | null) => void
  setGpsFile: (file: File | null) => void
  setVideoProcessing: (processing: boolean) => void
  setVideoResult: (result: DetectVideoResponse) => void
}

/**
 * In-memory store (not persisted to storage) holding the last detection
 * inputs/results. Because the store lives at module scope, results survive
 * navigating between pages and coming back.
 */
export const useDetectStore = create<DetectStore>((set, get) => ({
  activeTab: 'image',
  setActiveTab: (tab) => set({ activeTab: tab }),

  imageFile: null,
  imagePreviewUrl: null,
  imageResult: null,
  imageProcessing: false,
  setImageFile: (file) => {
    const previousUrl = get().imagePreviewUrl
    if (previousUrl) URL.revokeObjectURL(previousUrl)

    set({
      imageFile: file,
      imagePreviewUrl: file ? URL.createObjectURL(file) : null,
      // Selecting a different image (or removing it) invalidates the old result.
      imageResult: null,
    })
  },
  setImageProcessing: (processing) => set({ imageProcessing: processing }),
  setImageResult: (result) => set({ imageResult: result }),

  videoFile: null,
  gpsFile: null,
  videoResult: null,
  videoProcessing: false,
  setVideoFile: (file) =>
    set({
      videoFile: file,
      // A different video invalidates the previous video result.
      videoResult: null,
    }),
  setGpsFile: (gpsFile) => set({ gpsFile }),
  setVideoProcessing: (processing) => set({ videoProcessing: processing }),
  setVideoResult: (result) => set({ videoResult: result }),
}))
