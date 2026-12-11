import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common'
import { PrismaClient, Prisma } from '../generated/prisma/client.js'
import { UpdateTaskDto } from './dto/update-task.dto.js'
import { FindTaskQueryDto } from './dto/find-task-query.dto.js'

@Injectable()
export class TaskService {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(query?: FindTaskQueryDto) {
    const { title, completed, sort = 'asc', page = 1, limit = 10 } = query || {}

    const where = {
      ...(completed !== undefined ? { completed } : {}),
      ...(title !== undefined ? { title: { contains: title } } : {}),
    }

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        orderBy: [{ title: sort }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ])

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    })

    if (task === null) {
      throw new NotFoundException('Задача не найдена')
    }

    return task
  }

  create(title: string) {
    return this.prisma.task.create({ data: { title } })
  }

  async update(id: string, dto: UpdateTaskDto) {
    const { completed, title } = dto
    const hasCompleted = completed !== undefined
    const hasTitle = title !== undefined

    if (!hasCompleted && !hasTitle) {
      throw new BadRequestException('Укажи хотя бы одно поле для обновления')
    }

    try {
      return await this.prisma.task.update({
        where: { id },
        data: {
          ...(hasCompleted ? { completed } : {}),
          ...(hasTitle ? { title } : {}),
        },
      })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Задача не найдена')
      }

      throw error
    }
  }

  async delete(id: string) {
    try {
      return await this.prisma.task.delete({ where: { id } })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Задача не найдена')
      }

      throw error
    }
  }
}
