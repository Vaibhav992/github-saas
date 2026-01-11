import { TRPCError } from "@trpc/server";
import { toast } from "sonner";

export class AppError extends Error {
  constructor(
    message: string,
    public code: string = 'INTERNAL_SERVER_ERROR',
    public statusCode: number = 500,
    public isOperational: boolean = true
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const handleError = (error: unknown, context?: string): TRPCError => {
  console.error(`Error in ${context || 'unknown context'}:`, error);

  if (error instanceof AppError) {
    return new TRPCError({
      code: error.code as any,
      message: error.message,
    });
  }

  if (error instanceof TRPCError) {
    return error;
  }

  if (error instanceof Error) {
    // Handle specific error types
    if (error.message.includes('rate limit')) {
      return new TRPCError({
        code: 'TOO_MANY_REQUESTS',
        message: 'Rate limit exceeded. Please try again later.',
      });
    }

    if (error.message.includes('not found')) {
      return new TRPCError({
        code: 'NOT_FOUND',
        message: 'Resource not found.',
      });
    }

    if (error.message.includes('unauthorized')) {
      return new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Unauthorized access.',
      });
    }

    if (error.message.includes('validation')) {
      return new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Invalid input data.',
      });
    }
  }

  // Default error
  return new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred. Please try again.',
  });
};

export const showErrorToast = (error: unknown, fallbackMessage = 'An error occurred') => {
  let message = fallbackMessage;
  
  if (error instanceof Error) {
    message = error.message;
  } else if (typeof error === 'string') {
    message = error;
  }

  toast.error(message);
};

export const showSuccessToast = (message: string) => {
  toast.success(message);
};

// Database error handling
export const handleDatabaseError = (error: unknown): TRPCError => {
  if (error instanceof Error) {
    if (error.message.includes('Unique constraint')) {
      return new TRPCError({
        code: 'CONFLICT',
        message: 'This resource already exists.',
      });
    }

    if (error.message.includes('Foreign key constraint')) {
      return new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Invalid reference to another resource.',
      });
    }
  }

  return new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Database operation failed.',
  });
};

// API error handling
export const handleAPIError = (error: unknown, apiName: string): TRPCError => {
  console.error(`API Error in ${apiName}:`, error);

  if (error instanceof Error) {
    if (error.message.includes('401')) {
      return new TRPCError({
        code: 'UNAUTHORIZED',
        message: `${apiName} authentication failed.`,
      });
    }

    if (error.message.includes('403')) {
      return new TRPCError({
        code: 'FORBIDDEN',
        message: `${apiName} access denied.`,
      });
    }

    if (error.message.includes('429')) {
      return new TRPCError({
        code: 'TOO_MANY_REQUESTS',
        message: `${apiName} rate limit exceeded.`,
      });
    }

    if (error.message.includes('500')) {
      return new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `${apiName} service is temporarily unavailable.`,
      });
    }
  }

  return new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: `${apiName} request failed.`,
  });
};
