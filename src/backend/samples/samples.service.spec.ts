import { NotFoundException } from '@nestjs/common';
import { DetectedProperty, ExplorationSector, SampleStatus } from './sample.enums';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { SamplesService } from './samples.service';

describe('SamplesService', () => {
  let service: SamplesService;

  beforeEach(() => {
    service = new SamplesService();
  });

  it('creates, finds, updates, and removes a sample', () => {
    const input: CreateSampleInput = {
      title: 'Abisal crystal',
      description: 'Crystalline fragment',
      status: SampleStatus.SCANNING,
      properties: [DetectedProperty.CRYSTALLINE],
      collectedAt: new Date('2026-12-16T12:00:00.000Z'),
      sector: ExplorationSector.ABYSSAL_ZONE,
    };

    const created = service.create(input);
    expect(created.id).toBeTruthy();
    expect(service.findOne(created.id)).toEqual(created);

    const changes: UpdateSampleInput = {
      id: created.id,
      status: SampleStatus.CATALOGED,
    };
    const updated = service.update(changes);
    expect(updated.status).toBe(SampleStatus.CATALOGED);
    expect(updated.title).toBe(input.title);
    expect(service.remove(created.id).id).toBe(created.id);
    expect(service.findAll()).toEqual([]);
  });

  it('replaces an existing sample completely', () => {
    const created = service.create({
      title: 'Initial sample',
      description: 'Initial description',
      status: SampleStatus.QUARANTINED,
      properties: [DetectedProperty.RADIOACTIVE],
      collectedAt: new Date('2026-12-10T10:00:00.000Z'),
      sector: ExplorationSector.NORTH_CRATER,
    });

    const replaced = service.replace(created.id, {
      title: 'Replaced sample',
      description: 'Updated geological findings',
      status: SampleStatus.CATALOGED,
      properties: [DetectedProperty.ORGANIC, DetectedProperty.VOLATILE],
      collectedAt: new Date('2026-12-16T15:30:00.000Z'),
      sector: ExplorationSector.ALPHA_SUBSURFACE,
    });

    expect(replaced.id).toBe(created.id);
    expect(replaced.title).toBe('Replaced sample');
    expect(replaced.status).toBe(SampleStatus.CATALOGED);
    expect(replaced.properties).toEqual([
      DetectedProperty.ORGANIC,
      DetectedProperty.VOLATILE,
    ]);
    expect(replaced.sector).toBe(ExplorationSector.ALPHA_SUBSURFACE);
  });

  it('filters samples by status, sector, and detected property', () => {
    service.create({
      title: 'North crater ore',
      description: 'Radioactive basalt',
      status: SampleStatus.QUARANTINED,
      properties: [DetectedProperty.RADIOACTIVE, DetectedProperty.CRYSTALLINE],
      collectedAt: new Date('2026-12-15T08:00:00.000Z'),
      sector: ExplorationSector.NORTH_CRATER,
    });
    service.create({
      title: 'Abyssal spore',
      description: 'Organic bioluminescent residue',
      status: SampleStatus.CATALOGED,
      properties: [DetectedProperty.ORGANIC],
      collectedAt: new Date('2026-12-16T09:00:00.000Z'),
      sector: ExplorationSector.ABYSSAL_ZONE,
    });

    expect(service.findAll({ status: SampleStatus.QUARANTINED })).toHaveLength(1);
    expect(service.findAll({ sector: ExplorationSector.ABYSSAL_ZONE })).toHaveLength(1);
    expect(service.findAll({ property: DetectedProperty.CRYSTALLINE })).toHaveLength(1);
    expect(
      service.findAll({
        status: SampleStatus.CATALOGED,
        sector: ExplorationSector.NORTH_CRATER,
      }),
    ).toEqual([]);
  });

  it('throws when a sample does not exist', () => {
    expect(() => service.findOne('missing')).toThrow(NotFoundException);
    expect(() => service.remove('missing')).toThrow(NotFoundException);
    expect(() =>
      service.replace('missing', {
        title: 'Missing',
        description: 'Does not exist',
        status: SampleStatus.SCANNING,
        properties: [DetectedProperty.VOLATILE],
        collectedAt: new Date('2026-12-16T12:00:00.000Z'),
        sector: ExplorationSector.NORTH_CRATER,
      }),
    ).toThrow(NotFoundException);
  });
});
