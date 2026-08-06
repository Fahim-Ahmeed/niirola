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

import { radius } from "@/theme/radius";

export default function HomePage() {
  return (
    <div
      style={{
        width: "220px",
        height: "120px",
        background: "#F7F8F5",
        borderRadius: radius.xl,
      }}
    >
        Card
    </div>
  );
}