// import Image from 'next/image';
// import Link from 'next/link';

// import type { Category } from '../types/category.types';

// interface CategoryCardProps {
//   category: Category;
// }

// export function CategoryCard({ category }: CategoryCardProps) {
//   return (
//     <Link
//       href={`/categories/${category.slug}`}
//       className="group block overflow-hidden rounded-2xl bg-white"
//     >
//       <div className="relative aspect-[4/3] overflow-hidden bg-[#E8F1EC]">
//         {category.image?.url ? (
//           <Image
//             src={category.image.url}
//             alt={category.image.alt || category.name}
//             fill
//             className="object-cover transition-transform duration-500 group-hover:scale-105"
//           />
//         ) : (
//           <div className="flex h-full items-center justify-center text-sm text-[#1F5C45]">
//             {category.name}
//           </div>
//         )}
//       </div>

//       <div className="px-3 py-4 text-center">
//         <h3 className="text-base font-medium text-[#164536]">{category.name}</h3>
//       </div>
//     </Link>
//   );
// }
