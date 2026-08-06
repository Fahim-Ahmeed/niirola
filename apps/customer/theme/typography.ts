// Niirola Theme Typography v1.0

export const typography = {
  fontFamily: {
    heading: "'Plus Jakarta Sans', sans-serif",
    body: "'Inter', sans-serif",
  },

  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  lineHeight: {
    display: 1.2,
    heading: 1.3,
    body: 1.6,
    caption: 1.5,
  },

  fontSize: {
    display: "4rem",
    h1: "3rem",
    h2: "2.5rem",
    h3: "2rem",
    h4: "1.5rem",
    h5: "1.25rem",
    h6: "1.125rem",

    bodyLg: "1.125rem",
    body: "1rem",
    bodySm: "0.875rem",

    caption: "0.75rem",

    button: "1rem",
  },
} as const;