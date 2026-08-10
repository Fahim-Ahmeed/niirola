// export default function Home() {
//   return (
//     <main>
//       <h1>Niirola Customer Frontend</h1>
//     </main>
//   );
// }

// import { colors } from "@/theme/colors";

// export default function HomePage() {
//   console.log(colors.brand.primary);

//   return (
//     <main>
//       <h1>Niirola</h1>
//     </main>
//   );
// }

// import { colors } from "@/theme/colors";

// export default function HomePage() {
//   return (
//     <main
//       style={{
//         backgroundColor: colors.background.primary,
//         color: colors.text.primary,
//         minHeight: "100vh",
//         padding: "2rem",
//       }}
//     >
//       <h1 style={{ color: colors.brand.primary }}>
//         Welcome to Niirola
//       </h1>

//       <p style={{ color: colors.text.secondary }}>
//         Glow. Smile. Repeat.
//       </p>
//     </main>
//   );
// }

// import { spacing } from "@/theme/spacing";

// export default function HomePage() {
//   return (
//     <main
//       style={{
//         padding: spacing["5xl"],
//       }}
//     >
//       <h1>Niirola</h1>
//     </main>
//   );
// }

// import { radius } from "@/theme/radius";
// import { shadows } from "@/theme/shadows";
// console.log(process.env.NEXT_PUBLIC_APP_NAME);
// import { motion } from "@/theme/motion";
// export default function HomePage() {
//   return <h1>Niirola — CI/CD Live</h1>;
// }



//temporary
export default function Home() {
  return (
    <main className="min-h-screen bg-white px-6 py-16 text-gray-900">
      <div className="mx-auto flex min-h-[70vh] max-w-4xl items-center justify-center">
        <div className="w-full rounded-3xl border border-gray-200 bg-gray-50 p-10 text-center shadow-sm md:p-16">
          <div className="mb-6 inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
            ● Development in Progress
          </div>

          <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
            Niirola
          </h1>

          <h2 className="mb-6 text-2xl font-semibold md:text-3xl">
            Authentication Module
          </h2>

          <p className="mx-auto mb-10 max-w-2xl text-base leading-7 text-gray-600 md:text-lg">
            Our authentication system is currently under development.
            We are building a secure and scalable authentication experience
            for Niirola customers.
          </p>

          <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-6 text-left">
            <h3 className="mb-4 text-lg font-semibold">
              Current Development
            </h3>

            <ul className="space-y-3 text-sm text-gray-600 md:text-base">
              <li>✓ Authentication architecture</li>
              <li>⏳ Customer registration</li>
              <li>○ Customer login</li>
              <li>○ JWT authentication</li>
              <li>○ Protected routes</li>
              <li>○ Email verification</li>
              <li>○ Password recovery</li>
            </ul>
          </div>

          <p className="mt-8 text-sm text-gray-500">
            Niirola — Professional Cosmetics E-commerce Platform
          </p>
        </div>
      </div>
    </main>
  );
}
