// Niirola Theme Motion v1.0

export const motion = {
  duration: {
    fast: "150ms",
    normal: "250ms",
    slow: "350ms",
  },

  easing: {
    default: "ease-in-out",
    in: "ease-in",
    out: "ease-out",
    linear: "linear",
  },

  transition: {
    default: "all 250ms ease-in-out",
    color: "color 250ms ease-in-out",
    background: "background-color 250ms ease-in-out",
    shadow: "box-shadow 250ms ease-in-out",
    transform: "transform 250ms ease-in-out",
    opacity: "opacity 250ms ease-in-out",
  },
} as const;