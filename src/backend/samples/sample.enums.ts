import { registerEnumType } from '@nestjs/graphql';

/** Estados posibles del ciclo de vida de una muestra planetaria. */
export enum SampleStatus {
  QUARANTINED = 'Quarantined',
  SCANNING = 'Scanning',
  CATALOGED = 'Cataloged',
  DECOMMISSIONED = 'Decommissioned',
}

/** Propiedades físicas o biológicas detectadas en una muestra. */
export enum DetectedProperty {
  RADIOACTIVE = 'Radioactive',
  ORGANIC = 'Organic',
  CRYSTALLINE = 'Crystalline',
  VOLATILE = 'Volatile',
}

/** Sectores o biomas de exploración planetaria disponibles. */
export enum ExplorationSector {
  NORTH_CRATER = 'Cráter Norte',
  ALPHA_SUBSURFACE = 'Subsuelo Alpha',
  ABYSSAL_ZONE = 'Zona Abisal',
}

registerEnumType(SampleStatus, { name: 'SampleStatus' });
registerEnumType(DetectedProperty, { name: 'DetectedProperty' });
registerEnumType(ExplorationSector, { name: 'ExplorationSector' });
