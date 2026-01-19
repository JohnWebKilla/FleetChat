import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Clean up expired typing indicators every minute
crons.interval(
  "cleanup typing indicators",
  { minutes: 1 },
  internal.typing.cleanupExpired
);

export default crons;

