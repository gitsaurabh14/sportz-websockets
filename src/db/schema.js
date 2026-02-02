import {
  pgTable,
  pgEnum,
  serial,
  integer,
  text,
  text,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

/**
 * ENUMS
 */
export const matchStatusEnum = pgEnum("match_status", [
  "scheduled",
  "live",
  "finished",
]);

/**
 * MATCHES TABLE
 */
export const matches = pgTable(
  "matches",
  {
    id: serial("id").primaryKey(),
    sport: text("sport", { length: 50 }).notNull(),
    homeTeam: text("home_team", { length: 100 }).notNull(),
    awayTeam: text("away_team", { length: 100 }).notNull(),
    status: matchStatusEnum("status")
      .notNull()
      .default("scheduled"),
    startTime: timestamp("start_time", { withTimezone: true }).notNull(),
    endTime: timestamp("end_time", { withTimezone: true }),
    homeScore: integer("home_score").notNull().default(0),
    awayScore: integer("away_score").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    statusIdx: index("matches_status_idx").on(table.status),
    sportIdx: index("matches_sport_idx").on(table.sport),
    startTimeIdx: index("matches_start_time_idx").on(table.startTime),
  })
);

/**
 * COMMENTARY TABLE
 */
export const commentary = pgTable(
  "commentary",
  {
    id: serial("id").primaryKey(),
    matchId: integer("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    minute: integer("minute"), // e.g. 45, 90
    sequence: integer("sequence").notNull(), // ordering within same minute
    period: text("period", { length: 50 }), // e.g. "1st Half", "Q3", "OT"
    eventType: text("event_type", { length: 50 }).notNull(), // goal, foul, timeout
    actor: text("actor", { length: 100 }), // player / referee
    team: text("team", { length: 100 }), // home / away / team name
    message: text("message").notNull(),
    metadata: jsonb("metadata").default({}), // extensible event data
    tags: text("tags").array(), // comma-separated or simple labels
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    matchIdx: index("commentary_match_id_idx").on(table.matchId),
    matchSequenceIdx: index("commentary_match_sequence_idx").on(
      table.matchId,
      table.sequence
    ),
    createdAtIdx: index("commentary_created_at_idx").on(table.createdAt),
  })
);
