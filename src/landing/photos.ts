/** The images in public/landing (U171): AI-generated, illustrative, never a real person. */
export const PHOTOS = {
  'night-bedroom': [1600, 905], 'blue-hour': [1600, 905], 'sunrise-room': [1600, 905], 'first-light': [1600, 905],
  'morning-tea': [1600, 1195], 'rain-window': [1600, 1195], 'evening-listen': [1600, 1195], 'hands-breath': [1600, 1195],
  journal: [1600, 1195], 'hands-mat': [1600, 905], 'beach-dusk': [1600, 1195], 'thirty-mats': [1600, 905],
  circle: [1600, 1195], 'terrace-dusk': [1600, 905], coast: [1600, 905],
  'bw-lake': [1195, 1600], 'bw-curtain': [1195, 1600], 'bw-chair': [1195, 1600], 'bw-sea': [1600, 905], 'bw-hand': [1195, 1600],
} as const satisfies Record<string, readonly [number, number]>

export type PhotoName = keyof typeof PHOTOS
