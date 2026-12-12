"use client";

import { useActiveSection } from "@/app/context/active-section-context";
import * as m from "motion/react-m";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BsDownload, BsEnvelope } from "react-icons/bs";

const CvModal = dynamic(() => import("./cv-modal"), { ssr: false });

export default function IntroActions() {
    const router = useRouter();
    const { setActiveSection } = useActiveSection();
    const [isCvModalOpen, setIsCvModalOpen] = useState(false);
    const [hasOpenedCvModal, setHasOpenedCvModal] = useState(false);

    return (
        <>
            <m.button
                className="button_secondary group"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                    router.push("#contact");
                    setActiveSection("Contact");
                }}
            >
                Contact Me{" "}
                <BsEnvelope className="transition-all group-hover:translate-x-0.5" />
            </m.button>
            <m.button
                type="button"
                className="button_primary group"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                    setHasOpenedCvModal(true);
                    setIsCvModalOpen(true);
                }}
            >
                Download CV{" "}
                <BsDownload className="transition-all group-hover:translate-y-0.5" />
            </m.button>
            {hasOpenedCvModal && (
                <CvModal
                    isOpen={isCvModalOpen}
                    onClose={() => setIsCvModalOpen(false)}
                />
            )}
        </>
    );
}
