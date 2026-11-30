// Draft periodization from MASTERPLAN §3. Year ranges are astronomical years (1 BCE = 0).
export interface Era {
  readonly id: number;
  readonly nombre: string;
  readonly rango: string;
  readonly desde: number;
  readonly hasta: number;
}

export const ERAS: readonly Era[] = [
  { id: 0, nombre: "Primeros pobladores", rango: "hace +12.000 años", desde: -12000, hasta: -5000 },
  { id: 1, nombre: "Primeras aldeas y cerámica", rango: "c. 5000–1000 a. C.", desde: -5000, hasta: -1000 },
  { id: 2, nombre: "Sociedades prehispánicas", rango: "c. 1000 a. C.–1500", desde: -1000, hasta: 1499 },
  { id: 3, nombre: "Conquista", rango: "1499–1550", desde: 1499, hasta: 1550 },
  { id: 4, nombre: "Nuevo Reino y Virreinato", rango: "1550–1810", desde: 1550, hasta: 1810 },
  { id: 5, nombre: "Independencias y Gran Colombia", rango: "1810–1831", desde: 1810, hasta: 1831 },
  { id: 6, nombre: "Siglo XIX republicano", rango: "1831–1903", desde: 1831, hasta: 1903 },
  { id: 7, nombre: "Hegemonías y República Liberal", rango: "1903–1946", desde: 1903, hasta: 1946 },
  { id: 8, nombre: "La Violencia y Frente Nacional", rango: "1946–1974", desde: 1946, hasta: 1974 },
  { id: 9, nombre: "Conflicto y Constitución de 1991", rango: "1974–1991", desde: 1974, hasta: 1991 },
  { id: 10, nombre: "Colombia desde 1991", rango: "1991–hoy", desde: 1991, hasta: 2026 },
];
