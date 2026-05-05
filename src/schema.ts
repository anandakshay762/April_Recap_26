import { z } from "zod";

// ─── Legacy schemas (used by MonthRecap, RecapVertical2, google-search) ──────
const mostViewedServiceSchema = z.object({
  name: z.string(),
  duration: z.string(),
  price: z.string(),
});

export const recapSchema = z.object({
  user_name: z.string(),
  designation: z.string(),
  profile_pic_url: z.string(),
  topmate_link: z.string(),
  total_sessions: z.number(),
  month_sessions: z.number(),
  pct_lastmonth: z.number(),
  rating: z.number(),
  review_count: z.number(),
  top_pct: z.string(),
  profile_views: z.number(),
  most_viewed_service: mostViewedServiceSchema,
  pct_jan: z.number(),
  pct_feb: z.number(),
  pct_mar: z.number(),
  pct_apr: z.number(),
  user_bio: z.string().min(1).max(120).describe("Short 1-line bio shown on the intro card"),
});

export type RecapProps = z.infer<typeof recapSchema>;

export const recapSchemaV2 = recapSchema.extend({
  total_earnings: z.string().default("₹1,24,560").describe("Total earnings formatted string"),
});
export type RecapPropsV2 = z.infer<typeof recapSchemaV2>;

// ─── google-search-v2 schema ──────────────────────────────────────────────────
const ServiceSchema = z.object({
  name: z.string(),
  badge: z.string(),
});

const SourceSchema = z.object({
  name: z.string(),
  badge: z.string(),
});

const CitySchema = z.object({
  name: z.string(),
  badge: z.string(),
});

export const CompositionSchema = z.object({
  // Identity
  user_name: z.string(),
  designation: z.string(),
  profile_pic_url: z.string().url(),
  topmate_link: z.string(),
  month_label: z.string().default("April '26"),

  // Bookings slide
  month_sessions: z.number(),
  booking_context: z.string(),

  // Rating slide
  rating: z.number(),
  review_count: z.number(),

  // Profile views slide
  profile_views: z.string(),
  views_vs_last_month: z.string(),

  // Recognition slide
  top_pct: z.string(),

  // Top services
  top_services: z.tuple([ServiceSchema, ServiceSchema, ServiceSchema]),

  // Top booking sources
  top_sources: z.tuple([SourceSchema, SourceSchema, SourceSchema]),

  // Top cities
  top_cities: z.tuple([CitySchema, CitySchema, CitySchema]),
});

export type CompositionProps = z.infer<typeof CompositionSchema>;
