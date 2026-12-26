/** After the last round the TV adds tokens to points, one at a time. */
export const TALLY_LEAD_MS = 1500;
export const TALLY_STEP_MS = 500;
export const TALLY_HOLD_MS = 2500;

/** How long TokenTally needs. */
export const getTallyMs = (mostTokens: number) => TALLY_LEAD_MS + mostTokens * TALLY_STEP_MS + TALLY_HOLD_MS;
