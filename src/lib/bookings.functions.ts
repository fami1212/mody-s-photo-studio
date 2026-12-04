import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { bookingInputSchema, insertPublicBooking, listPublicBookingDates } from "./bookings.server";

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  });

const availabilityRangeSchema = z
  .object({
    startDate: isoDateSchema,
    endDate: isoDateSchema,
  })
  .refine(({ startDate, endDate }) => {
    const duration =
      Date.parse(`${endDate}T00:00:00.000Z`) - Date.parse(`${startDate}T00:00:00.000Z`);
    return duration >= 0 && duration <= 62 * 24 * 60 * 60 * 1000;
  }, "La période demandée est invalide.");

export const getPublicBookingDates = createServerFn({ method: "GET" })
  .inputValidator((data) => availabilityRangeSchema.parse(data))
  .handler(async ({ data }) => listPublicBookingDates(data.startDate, data.endDate));

export const submitBooking = createServerFn({ method: "POST" })
  .inputValidator((data) => bookingInputSchema.parse(data))
  .handler(async ({ data }) => {
    const inserted = await insertPublicBooking(data);
    if (!inserted) {
      return {
        ok: false as const,
        error:
          "Cette date et cette heure sont déjà réservées. Choisissez un autre créneau ou une autre date.",
      };
    }
    return { ok: true as const };
  });
