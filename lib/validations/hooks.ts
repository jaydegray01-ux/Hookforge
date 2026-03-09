import { z } from "zod";
import { NICHES, PLATFORMS, TONES } from "@/config/constants";
import type { Niche, Platform, Tone } from "@/types/database";

export const generateHooksSchema = z.object({
  productName: z
    .string()
    .min(1, "Product name is required")
    .max(100, "Product name must be 100 characters or less"),
  productUrl: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .nullable()
    .or(z.literal("")),
  niche: z.enum(NICHES as [Niche, ...Niche[]]),
  platform: z.enum(PLATFORMS as [Platform, ...Platform[]]),
  tone: z.enum(TONES as [Tone, ...Tone[]]),
  quantity: z
    .number()
    .int()
    .min(1, "Quantity must be at least 1")
    .max(50, "Quantity cannot exceed 50"),
});

export type GenerateHooksInput = z.infer<typeof generateHooksSchema>;
