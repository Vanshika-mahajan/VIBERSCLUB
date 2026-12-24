"use client";

import { createContext, useContext } from "react";

/**
 * The phone templates (2026-12-20) are on only where PhoneContext is true (/preview/phone), so /home,
 * /preview and /preview/daily do not change.
 */
export const PhoneContext = createContext(false);
export const usePhone = () => useContext(PhoneContext);
