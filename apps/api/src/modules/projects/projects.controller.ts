import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { PAGINATION, PROJECT_VALIDATION } from '@repo/constants';
import { CreateProjectDto } from './dto/create-project.dto';
import { ListProjectsQueryDto } from './dto/list-projects-query.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @Roles('ADMIN', 'PM', 'REVIEWER')
  async list(@CurrentUser() user: JwtPayload, @Query() query: ListProjectsQueryDto) {
    const page = Math.max(1, parseInt(query.page ?? '', 10) || PAGINATION.DEFAULT_PAGE);
    const limit = Math.min(
      PAGINATION.MAX_LIMIT,
      Math.max(1, parseInt(query.limit ?? '', 10) || PAGINATION.DEFAULT_LIMIT)
    );
    const allowedSortBy = ['updatedAt', 'createdAt', 'name', 'status'];
    const sortBy = allowedSortBy.includes(query.sortBy ?? '') ? query.sortBy! : 'updatedAt';
    const sortOrder: 'asc' | 'desc' = query.sortOrder === 'asc' ? 'asc' : 'desc';

    return this.projectsService.list(user.tenantId, user.sub, user.role, {
      page,
      limit,
      sortBy,
      sortOrder,
    });
  }

  @Post()
  @Roles('ADMIN', 'PM')
  @HttpCode(HttpStatus.CREATED)
  async create(@CurrentUser() user: JwtPayload, @Body() dto: CreateProjectDto) {
    if (!dto.name) {
      throw new BadRequestException('Le nom du projet est requis');
    }
    if (
      !dto.description ||
      dto.description.trim().length < PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH
    ) {
      throw new BadRequestException(
        `La description doit contenir au moins ${PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH} caractères`
      );
    }
    return this.projectsService.create(dto.name, dto.description, user.tenantId, user.sub);
  }

  @Delete(':id')
  @Roles('ADMIN', 'PM')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    await this.projectsService.softDelete(id, user.tenantId, user.sub, user.role);
  }

  @Patch(':id/restore')
  @Roles('ADMIN', 'PM')
  async restore(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.projectsService.restore(id, user.tenantId, user.sub, user.role);
  }

  @Patch(':id')
  @Roles('ADMIN', 'PM')
  async update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto
  ) {
    return this.projectsService.update(id, user.tenantId, user.sub, user.role, dto);
  }

  @Get(':id')
  @Roles('ADMIN', 'PM', 'REVIEWER')
  async findById(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.projectsService.findById(id, user.tenantId, user.sub, user.role);
  }
}
