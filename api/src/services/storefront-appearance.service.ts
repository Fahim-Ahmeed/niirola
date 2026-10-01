import { Types } from "mongoose";
import StorefrontAppearanceOverride from "../models/StorefrontAppearanceOverride.model";

export type StorefrontAppearanceTargetType =
  | "product"
  | "category"
  | "brand"
  | "banner"
  | "bundle";

export type StorefrontAppearanceStyle = Record<string, unknown>;

const styleKeyByTargetType = {
  product: "product",
  category: "category",
  brand: "brand",
  banner: "banner",
  bundle: "bundle",
} as const;

type AppearanceOverrideDocument = {
  targetId: Types.ObjectId;
  styles?: Partial<
    Record<
      StorefrontAppearanceTargetType,
      StorefrontAppearanceStyle | undefined
    >
  >;
};

/**
 * Returns active appearance overrides for multiple storefront entities.
 *
 * This is intentionally bulk-based so storefront list APIs do not create
 * one appearance query per product/card.
 */
export const getActiveAppearanceMap = async (
  targetType: StorefrontAppearanceTargetType,
  targetIds: Array<string | Types.ObjectId>,
): Promise<Map<string, StorefrontAppearanceStyle>> => {
  const uniqueIds = [
    ...new Set(
      targetIds
        .map((id) => id.toString())
        .filter((id) => Types.ObjectId.isValid(id)),
    ),
  ];

  if (uniqueIds.length === 0) {
    return new Map();
  }

  const objectIds = uniqueIds.map((id) => new Types.ObjectId(id));

  const overrides = (await StorefrontAppearanceOverride.find({
    targetType,
    targetId: { $in: objectIds },
    isActive: true,
  })
    .select("targetId styles")
    .lean()) as unknown as AppearanceOverrideDocument[];

  const styleKey = styleKeyByTargetType[targetType];

  const appearanceMap = new Map<string, StorefrontAppearanceStyle>();

  for (const override of overrides) {
    const style = override.styles?.[styleKey];

    if (style) {
      appearanceMap.set(override.targetId.toString(), style);
    }
  }

  return appearanceMap;
};

/**
 * Returns the active appearance override for a single storefront entity.
 */
export const getActiveAppearance = async (
  targetType: StorefrontAppearanceTargetType,
  targetId: string | Types.ObjectId,
): Promise<StorefrontAppearanceStyle | null> => {
  const id = targetId.toString();

  if (!Types.ObjectId.isValid(id)) {
    return null;
  }

  const styleKey = styleKeyByTargetType[targetType];

  const override = (await StorefrontAppearanceOverride.findOne({
    targetType,
    targetId: new Types.ObjectId(id),
    isActive: true,
  })
    .select("targetId styles")
    .lean()) as unknown as AppearanceOverrideDocument | null;

  if (!override) {
    return null;
  }

  return override.styles?.[styleKey] ?? null;
};