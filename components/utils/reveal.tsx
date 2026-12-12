"use client";

import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import type { ReactNode } from "react";

interface Props {
    className?: string;
    index?: number;
    children: ReactNode;
}

const Reveal = ({ index, children, className }: Props) => {
    return (
        <motion.div
            variants={{
                hidden: { opacity: 0, y: 75 },
                visible: { opacity: 1, y: 0 },
            }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.25, delay: index ? index * 0.08 : 0.25 }}
            className={cn(className)}
        >
            {children}
        </motion.div>
    );
};

export default Reveal;
