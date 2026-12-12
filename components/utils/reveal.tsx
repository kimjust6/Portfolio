"use client";

import { cn } from "@/lib/utils";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

interface Props {
    className?: string;
    index?: number;
    children: ReactNode;
}

const Reveal = ({ index, children, className }: Props) => {
    return (
        <m.div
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
        </m.div>
    );
};

export default Reveal;
