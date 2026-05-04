import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().email("Invalid email"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password required"),
});

export const taskCreateSchema = z.object({
  title: z.string().min(1).max(200),
  date: z.string().optional(), // YYYY-MM-DD
  isFixed: z.boolean().optional(),
});

export const taskUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  isCompleted: z.boolean().optional(),
  isFixed: z.boolean().optional(),
});

export const reflectionSchema = z.object({
  date: z.string().optional(),
  wentWell: z.string().max(2000).optional().default(""),
  wentWrong: z.string().max(2000).optional().default(""),
  lessons: z.string().max(2000).optional().default(""),
});
