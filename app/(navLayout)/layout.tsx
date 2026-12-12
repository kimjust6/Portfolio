import Footer from "@/components/footer";
import Navigation from "@/components/navbar";
import ActiveSectionContextProvider from "../context/active-section-context";

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ActiveSectionContextProvider>
            <Navigation />
            {children}
            <Footer />
        </ActiveSectionContextProvider>
    );
}
