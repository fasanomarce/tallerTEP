import { registerEnumType } from '@nestjs/graphql';

export enum SampleStatus {
  QUARANTINED = 'Quarantined',
  SCANNING = 'Scanning',
  CATALOGED = 'Cataloged',
  DECOMMISSIONED = 'Decommissioned',
}

export enum DetectedProperty {
  RADIOACTIVE = 'Radioactive',
  ORGANIC = 'Organic',
  CRYSTALLINE = 'Crystalline',
  VOLATILE = 'Volatile',
}

export enum ExplorationSector {
  NORTH_CRATER = 'Cráter Norte',
  ALPHA_SUBSURFACE = 'Subsuelo Alpha',
  ABYSSAL_ZONE = 'Zona Abisal',
}

registerEnumType(SampleStatus, { name: 'SampleStatus' });
registerEnumType(DetectedProperty, { name: 'DetectedProperty' });
registerEnumType(ExplorationSector, { name: 'ExplorationSector' });
