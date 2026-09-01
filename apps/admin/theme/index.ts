import { colors } from "./colors";
import { typography } from "./typography";
import { spacing } from "./spacing";
import { radius } from "./radius";
import { shadows } from "./shadows";
import { motion } from "./motion";

export { colors, typography, spacing, radius, shadows, motion };

export const theme = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
  motion,
} as const;