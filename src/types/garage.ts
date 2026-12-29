export type GarageCarSpec = {
  label: string
  value: string
}

export type GarageTechSpec = {
  icon: string
  label: string
  value: string
  note?: string
}

export type GarageCar = {
  id: string
  brand: string
  title: string
  subtitle: string
  status: string
  damage: string
  image: string
  imagePosition: string
  imageZoom?: number
  specs?: GarageCarSpec[]
  gallery?: string[]
  technicalSpecs?: GarageTechSpec[]
}
