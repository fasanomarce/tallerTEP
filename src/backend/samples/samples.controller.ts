import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseFilters,
} from '@nestjs/common';
import { HttpExceptionFilter } from '../common/filters/http-exception.filter';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSamplesQueryDto } from './dto/filter-samples-query.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './models/sample.model';
import { SamplesService } from './samples.service';

/**
 * Expone mediante API REST las operaciones CRUD del catálogo de muestras planetarias.
 */
@Controller('api/samples')
@UseFilters(HttpExceptionFilter)
export class SamplesController {
  /**
   * Inicializa el controlador REST con el servicio compartido de muestras.
   * @param samplesService Servicio encargado de gestionar el catálogo en memoria.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Consulta todas las muestras registradas, con soporte opcional de filtrado por
   * estado (`status`), sector (`sector`) o propiedad detectada (`property`).
   * @param filters Parámetros de consulta validados.
   * @returns Lista de muestras coincidentes.
   */
  @Get()
  findAll(@Query() filters: FilterSamplesQueryDto): Sample[] {
    return this.samplesService.findAll(filters);
  }

  /**
   * Consulta una muestra específica mediante su identificador único.
   * @param id Identificador único de la muestra.
   * @returns La muestra encontrada.
   */
  @Get(':id')
  findOne(@Param('id') id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Crea una nueva muestra geológica o anomalía biológica en el catálogo.
   * @param createSampleDto Datos validados de la nueva muestra.
   * @returns La muestra creada con su identificador asignado.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createSampleDto: CreateSampleDto): Sample {
    return this.samplesService.create(createSampleDto);
  }

  /**
   * Reemplaza por completo los datos de una muestra existente.
   * @param id Identificador único de la muestra a reemplazar.
   * @param replaceSampleDto Conjunto completo de nuevos datos validados.
   * @returns La muestra actualizada.
   */
  @Put(':id')
  replace(
    @Param('id') id: string,
    @Body() replaceSampleDto: CreateSampleDto,
  ): Sample {
    return this.samplesService.replace(id, replaceSampleDto);
  }

  /**
   * Actualiza parcialmente uno o más campos de una muestra existente.
   * @param id Identificador único de la muestra a modificar.
   * @param updateSampleDto Campos opcionales validados que se actualizarán.
   * @returns La muestra actualizada.
   */
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSampleDto: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update({ id, ...updateSampleDto });
  }

  /**
   * Elimina una muestra del catálogo y devuelve el registro eliminado.
   * @param id Identificador único de la muestra a eliminar.
   * @returns La muestra eliminada.
   */
  @Delete(':id')
  remove(@Param('id') id: string): Sample {
    return this.samplesService.remove(id);
  }
}
