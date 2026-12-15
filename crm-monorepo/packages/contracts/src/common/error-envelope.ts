import { z } from 'zod';
import { UuidSchema } from './primitives.js';

export const FieldErrorSchema = z.object({
  field: z.string().min(1),
  code: z.string().min(1),
  message: z.string().min(1),
});
export type FieldError = z.infer<typeof FieldErrorSchema>;

/**
 * Standard Error Envelope shared across C14, C19, C20, C23, C24:
 * { code, message, field_errors, correlation_id }
 */
export const ErrorEnvelopeSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  field_errors: z.array(FieldErrorSchema),
  correlation_id: UuidSchema,
});
export type ErrorEnvelope = z.infer<typeof ErrorEnvelopeSchema>;
