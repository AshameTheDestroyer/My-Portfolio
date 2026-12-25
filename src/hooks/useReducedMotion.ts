import { useMediaQuery } from "./useMediaQuery";

/** Also true on very low screens (a phone on its side), where a pinned scene would not fit. */
export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce), (max-height: 479px)");
