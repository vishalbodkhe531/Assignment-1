import { z } from "zod";
export const reviewSchema = z.object({ employeeId: z.string().uuid(), reviewMonth: z.string().regex(/^\d{4}-\d{2}-01$/), outputQuality: z.coerce.number().int().min(1).max(5), attendance: z.coerce.number().int().min(1).max(5), teamwork: z.coerce.number().int().min(1).max(5), comment: z.string().trim().min(20).max(2000) });
export type ReviewInput = z.infer<typeof reviewSchema>;
