"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export default function PageTemplate({ children }: { children: ReactNode }) {
  return <motion.div className="page-transition" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.32, ease: "easeOut" }}>{children}</motion.div>;
}