import { ALLOWED_FONTS, DEFAULT_FONT } from "../config/constants.js";
import { env } from "../config/env.js";
import { AppError } from "../config/errors.js";

export function normalizeFont(fontFamily: string): { fontFamily: string; warning?: string } {
  if (ALLOWED_FONTS.includes(fontFamily as (typeof ALLOWED_FONTS)[number])) {
    return { fontFamily };
  }

  if (env.TEMPLATE_STRICT_FONTS) {
    throw new AppError(400, "FONT_NOT_ALLOWED", `Font ${fontFamily} is not in allowlist`);
  }

  return {
    fontFamily: DEFAULT_FONT,
    warning: `Font ${fontFamily} replaced with ${DEFAULT_FONT}`
  };
}
