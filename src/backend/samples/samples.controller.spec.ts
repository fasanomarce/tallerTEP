import { BadRequestException, NotFoundException, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSamplesQueryDto } from './dto/filter-samples-query.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { DetectedProperty, ExplorationSector, SampleStatus } from './sample.enums';
import { SamplesController } from './samples.controller';
import { SamplesService } from './samples.service';

describe('SamplesController', () => {
  let controller: SamplesController;

  const validationPipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SamplesController],
      providers: [SamplesService],
    }).compile();

    controller = module.get<SamplesController>(SamplesController);
  });

  it('executes full REST CRUD lifecycle (create, findAll, findOne, patch, put, delete)', () => {
    const created = controller.create({
      title: 'Espora bioluminiscente',
      description: 'Anomalía biológica hallada en cueva húmeda.',
      status: SampleStatus.QUARANTINED,
      properties: [DetectedProperty.ORGANIC, DetectedProperty.VOLATILE],
      collectedAt: new Date('2026-12-16T10:00:00.000Z'),
      sector: ExplorationSector.ALPHA_SUBSURFACE,
    });

    expect(created.id).toBeDefined();
    expect(controller.findAll({})).toHaveLength(1);
    expect(controller.findOne(created.id)).toEqual(created);

    const patched = controller.update(created.id, {
      status: SampleStatus.SCANNING,
    });
    expect(patched.status).toBe(SampleStatus.SCANNING);
    expect(patched.title).toBe(created.title);

    const replaced = controller.replace(created.id, {
      title: 'Cristal mineralizado',
      description: 'Muestra reclasificada tras espectroscopía.',
      status: SampleStatus.CATALOGED,
      properties: [DetectedProperty.CRYSTALLINE],
      collectedAt: new Date('2026-12-16T14:00:00.000Z'),
      sector: ExplorationSector.NORTH_CRATER,
    });
    expect(replaced.id).toBe(created.id);
    expect(replaced.title).toBe('Cristal mineralizado');
    expect(replaced.sector).toBe(ExplorationSector.NORTH_CRATER);

    const removed = controller.remove(created.id);
    expect(removed.id).toBe(created.id);
    expect(controller.findAll({})).toEqual([]);
  });

  it('filters samples through query parameters', () => {
    controller.create({
      title: 'Basalto radiactivo',
      description: 'Fragmento del cráter.',
      status: SampleStatus.SCANNING,
      properties: [DetectedProperty.RADIOACTIVE],
      collectedAt: new Date('2026-12-16T11:00:00.000Z'),
      sector: ExplorationSector.NORTH_CRATER,
    });
    controller.create({
      title: 'Sedimento abisal',
      description: 'Muestra profunda orgánica.',
      status: SampleStatus.CATALOGED,
      properties: [DetectedProperty.ORGANIC],
      collectedAt: new Date('2026-12-16T12:00:00.000Z'),
      sector: ExplorationSector.ABYSSAL_ZONE,
    });

    const filtered = controller.findAll({
      sector: ExplorationSector.ABYSSAL_ZONE,
      property: DetectedProperty.ORGANIC,
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Sedimento abisal');
  });

  it('throws NotFoundException for unknown ids', () => {
    expect(() => controller.findOne('unknown-id')).toThrow(NotFoundException);
    expect(() =>
      controller.update('unknown-id', { status: SampleStatus.DECOMMISSIONED }),
    ).toThrow(NotFoundException);
    expect(() => controller.remove('unknown-id')).toThrow(NotFoundException);
  });

  it('transforms and validates CreateSampleDto ISO dates and rejects invalid payloads', async () => {
    const dto = (await validationPipe.transform(
      {
        title: 'Cristal abisal',
        description: 'Estructura translúcida.',
        status: 'Scanning',
        properties: ['Crystalline', 'Volatile'],
        collectedAt: '2026-12-16T12:00:00.000Z',
        sector: 'Zona Abisal',
      },
      { type: 'body', metatype: CreateSampleDto },
    )) as CreateSampleDto;

    expect(dto.collectedAt).toBeInstanceOf(Date);
    expect(dto.collectedAt.toISOString()).toBe('2026-12-16T12:00:00.000Z');

    await expect(
      validationPipe.transform(
        {
          title: 'Cristal inválido',
          description: 'Fecha mal formada',
          status: 'Scanning',
          properties: ['Crystalline'],
          collectedAt: 'fecha-invalida',
          sector: 'Zona Abisal',
        },
        { type: 'body', metatype: CreateSampleDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      validationPipe.transform(
        {
          title: 'Propiedades duplicadas',
          description: 'No debe permitir duplicados',
          status: 'Scanning',
          properties: ['Volatile', 'Volatile'],
          collectedAt: '2026-12-16T12:00:00.000Z',
          sector: 'Zona Abisal',
        },
        { type: 'body', metatype: CreateSampleDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      validationPipe.transform(
        {
          title: 'Campo extra',
          description: 'Debe fallar por forbidNonWhitelisted',
          status: 'Scanning',
          properties: ['Organic'],
          collectedAt: '2026-12-16T12:00:00.000Z',
          sector: 'Cráter Norte',
          extraField: true,
        },
        { type: 'body', metatype: CreateSampleDto },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('validates UpdateSampleDto and FilterSamplesQueryDto correctly', async () => {
    const partial = (await validationPipe.transform(
      {
        status: 'Cataloged',
        collectedAt: '2026-12-16T18:00:00.000Z',
      },
      { type: 'body', metatype: UpdateSampleDto },
    )) as UpdateSampleDto;

    expect(partial.status).toBe(SampleStatus.CATALOGED);
    expect(partial.collectedAt).toBeInstanceOf(Date);

    await expect(
      validationPipe.transform(
        { title: null },
        { type: 'body', metatype: UpdateSampleDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      validationPipe.transform(
        { status: 'InvalidStatus' },
        { type: 'query', metatype: FilterSamplesQueryDto },
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
