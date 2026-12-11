import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common'
import type { Request, Response } from 'express'

@Catch()
export class HttpExceptionFilter implements ExceptionFilter<unknown> {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp()
    const request = http.getRequest<Request>()
    const response = http.getResponse<Response>()

    const isHttpException = exception instanceof HttpException

    const DEFAULT_MESSAGE = 'Внутренняя ошибка сервера'
    const DEFAULT_STATUS_CODE = 500

    const statusCode = isHttpException
      ? exception.getStatus()
      : DEFAULT_STATUS_CODE

    if (statusCode >= DEFAULT_STATUS_CODE && statusCode < 600) {
      const summary = `${request.method} ${request.path} → ${statusCode}`

      if (exception instanceof Error) {
        this.logger.error(summary, exception.stack ?? exception.message)
      } else {
        this.logger.error(
          `${summary}: выброшено значение типа ${typeof exception}`,
        )
      }
    }

    if (isHttpException) {
      const payload = exception.getResponse()
      const message =
        typeof payload === 'string'
          ? payload
          : 'message' in payload
            ? payload.message
            : exception.message

      const messages = Array.isArray(message)
        ? message
        : [typeof message === 'string' ? message : exception.message]

      response.status(statusCode).json({
        statusCode,
        messages:
          statusCode >= DEFAULT_STATUS_CODE ? [DEFAULT_MESSAGE] : messages,
        path: request.path,
      })

      return
    }

    response.status(statusCode).json({
      statusCode,
      messages: [DEFAULT_MESSAGE],
      path: request.path,
    })
  }
}
