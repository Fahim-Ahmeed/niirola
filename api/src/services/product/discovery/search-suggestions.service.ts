import { Product } from '../../../models/product.model';
import { Brand } from '../../../models/brand.model';
import { Category } from '../../../models/category.model';

const MAX_RESULTS_PER_TYPE = 5;
const MIN_QUERY_LENGTH = 2;

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export type ProductSuggestion = {
  type: 'product';
  id: string;
  name: string;
  slug: string;
  image?: string;
};

export type BrandSuggestion = {
  type: 'brand';
  id: string;
  name: string;
  slug: string;
  image?: string;
};

export type CategorySuggestion = {
  type: 'category';
  id: string;
  name: string;
  slug: string;
  image?: string;
};

export type ProductSuggestionsResult = {
  products: ProductSuggestion[];
  brands: BrandSuggestion[];
  categories: CategorySuggestion[];
};

export const getProductSuggestions = async (
  rawQuery: string,
): Promise<ProductSuggestionsResult> => {
  const query = rawQuery.trim().replace(/\s+/g, ' ');

  if (query.length < MIN_QUERY_LENGTH) {
    return {
      products: [],
      brands: [],
      categories: [],
    };
  }

  const escapedQuery = escapeRegExp(query);

  const exactRegex = `^${escapedQuery}$`;
  const prefixRegex = `^${escapedQuery}`;
  const wordPrefixRegex = `(^|\\s)${escapedQuery}`;

  const containsRegex = new RegExp(
    escapedQuery,
    'i',
  );

  const [
    products,
    brands,
    categories,
  ] = await Promise.all([
    Product.aggregate<ProductSuggestion>([
      {
        $match: {
          status: 'active',
          $or: [
            { name: containsRegex },
            { slug: containsRegex },
            { shortDescription: containsRegex },
          ],
        },
      },

      {
        $addFields: {
          suggestionScore: {
            $switch: {
              branches: [
                // Exact product-name match.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: exactRegex,
                      options: 'i',
                    },
                  },
                  then: 100,
                },

                // Product name starts with the query.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: prefixRegex,
                      options: 'i',
                    },
                  },
                  then: 95,
                },

                // Query starts a word inside the product name.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: wordPrefixRegex,
                      options: 'i',
                    },
                  },
                  then: 90,
                },

                // Slug starts with the query.
                {
                  case: {
                    $regexMatch: {
                      input: '$slug',
                      regex: prefixRegex,
                      options: 'i',
                    },
                  },
                  then: 80,
                },

                // Query appears somewhere in product name.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: escapedQuery,
                      options: 'i',
                    },
                  },
                  then: 70,
                },

                // Query appears in short description.
                {
                  case: {
                    $regexMatch: {
                      input: {
                        $ifNull: ['$shortDescription', ''],
                      },
                      regex: escapedQuery,
                      options: 'i',
                    },
                  },
                  then: 60,
                },
              ],

              default: 50,
            },
          },
        },
      },

      {
        $sort: {
          suggestionScore: -1,
          isFeatured: -1,
          priority: -1,
          searchBoost: -1,
          createdAt: -1,
          _id: 1,
        },
      },

      {
        $limit: MAX_RESULTS_PER_TYPE,
      },

      {
        $project: {
          _id: 0,

          type: {
            $literal: 'product',
          },

          id: {
            $toString: '$_id',
          },

          name: 1,

          slug: 1,

          image: {
            $let: {
              vars: {
                primaryImage: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: {
                          $ifNull: ['$images', []],
                        },
                        as: 'image',
                        cond: {
                          $eq: [
                            '$$image.isPrimary',
                            true,
                          ],
                        },
                      },
                    },
                    0,
                  ],
                },

                firstImage: {
                  $arrayElemAt: [
                    {
                      $ifNull: ['$images', []],
                    },
                    0,
                  ],
                },
              },

              in: {
                $ifNull: [
                  '$$primaryImage.url',
                  '$$firstImage.url',
                ],
              },
            },
          },
        },
      },
    ]),

    Brand.aggregate<BrandSuggestion>([
      {
        $match: {
          isActive: true,

          $or: [
            { name: containsRegex },
            { slug: containsRegex },
          ],
        },
      },

      {
        $addFields: {
          suggestionScore: {
            $switch: {
              branches: [
                // Exact brand-name match.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: exactRegex,
                      options: 'i',
                    },
                  },
                  then: 100,
                },

                // Brand name starts with query.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: prefixRegex,
                      options: 'i',
                    },
                  },
                  then: 95,
                },

                // Query starts a word inside brand name.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: wordPrefixRegex,
                      options: 'i',
                    },
                  },
                  then: 90,
                },

                // Slug starts with query.
                {
                  case: {
                    $regexMatch: {
                      input: '$slug',
                      regex: prefixRegex,
                      options: 'i',
                    },
                  },
                  then: 80,
                },

                // Query appears somewhere in brand name.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: escapedQuery,
                      options: 'i',
                    },
                  },
                  then: 70,
                },
              ],

              default: 60,
            },
          },
        },
      },

      {
        $sort: {
          suggestionScore: -1,
          sortOrder: 1,
          name: 1,
          _id: 1,
        },
      },

      {
        $limit: MAX_RESULTS_PER_TYPE,
      },

      {
        $project: {
          _id: 0,

          type: {
            $literal: 'brand',
          },

          id: {
            $toString: '$_id',
          },

          name: 1,

          slug: 1,
          image: '$logo.url',
        },
      },
    ]),

    Category.aggregate<CategorySuggestion>([
      {
        $match: {
          isActive: true,

          $or: [
            { name: containsRegex },
            { slug: containsRegex },
          ],
        },
      },

      {
        $addFields: {
          suggestionScore: {
            $switch: {
              branches: [
                // Exact category-name match.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: exactRegex,
                      options: 'i',
                    },
                  },
                  then: 100,
                },

                // Category name starts with query.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: prefixRegex,
                      options: 'i',
                    },
                  },
                  then: 95,
                },

                // Query starts a word inside category name.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: wordPrefixRegex,
                      options: 'i',
                    },
                  },
                  then: 90,
                },

                // Slug starts with query.
                {
                  case: {
                    $regexMatch: {
                      input: '$slug',
                      regex: prefixRegex,
                      options: 'i',
                    },
                  },
                  then: 80,
                },

                // Query appears somewhere in category name.
                {
                  case: {
                    $regexMatch: {
                      input: '$name',
                      regex: escapedQuery,
                      options: 'i',
                    },
                  },
                  then: 70,
                },
              ],

              default: 60,
            },
          },
        },
      },

      {
        $sort: {
          suggestionScore: -1,
          sortOrder: 1,
          name: 1,
          _id: 1,
        },
      },

      {
        $limit: MAX_RESULTS_PER_TYPE,
      },

      {
        $project: {
          _id: 0,

          type: {
            $literal: 'category',
          },

          id: {
            $toString: '$_id',
          },

          name: 1,

          slug: 1,
          image: '$image.url',
        },
      },
    ]),
  ]);

  return {
    products,
    brands,
    categories,
  };
};