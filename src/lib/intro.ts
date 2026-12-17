import { createContext, useContext } from "react";

/** True once the intro overlay has started to lift, so the hero can play its entrance. */
export const IntroContext = createContext(true);
export const useIntroReady = () => useContext(IntroContext);
