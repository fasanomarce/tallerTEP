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

  it('throws when a sample does not exist', () => {
    expect(() => service.findOne('missing')).toThrow(NotFoundException);
    expect(() => service.remove('missing')).toThrow(NotFoundException);
  });
});
