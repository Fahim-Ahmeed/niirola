// Niirola Theme Colors v1.0

export const colors = {
  storefront: {
    primary: "#E86A17",
    secondary: "#121212",
    accent: "#F4E2D8",
    background: "#FAFAFA",
    text: "#222222",
    button: "#E86A17",
  },

  brand: {
    primary: "var(--color-primary)",
    secondary: "#7FAF91",
    accent: "#D9B65D",
  },

  neutral: {
    50: "#F9FAF9",
    100: "#F3F5F3",
    200: "#E6EBE7",
    300: "#D4DCD6",
    400: "#AEBBB1",
    500: "#87998B",
    600: "#64766A",
    700: "#4A5B50",
    800: "#334139",
    900: "#1F2923",
    950: "#111714",
  },

  background: {
    primary: "#FCFCFA",
    secondary: "var(--color-background)",
    muted: "#F1F3EF",
  },

  surface: {
    primary: "#FFFFFF",
    hover: "#F8FAF8",
    active: "#EEF3EF",
  },

  border: {
    light: "#E8ECE8",
    DEFAULT: "#D8DED9",
    strong: "#B7C2BA",
  },

  text: {
    primary: "#1F2923",
    secondary: "#4A5B50",
    muted: "#6F8075",
    inverse: "#FFFFFF",
  },

  semantic: {
    success: "#2E7D32",
    warning: "#F9A825",
    error: "#D32F2F",
    info: "#0288D1",
  },
} as const;