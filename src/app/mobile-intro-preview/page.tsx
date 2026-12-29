import MobilePortfolioHero from
    '@/components/sections/hero/MobilePortfolioHero';

export default function MobileIntroPreview() {
    return (
        <main data-mobile-hero-preview>
            <style>{`
                body:has([data-mobile-hero-preview])
                [data-alloy-header] {
                    display: none !important;
                }
            `}</style>

            <a
                href="/"
                className="
                    fixed right-4 top-4 z-[100]
                    rounded-md border border-white/20
                    bg-[#211916]/90
                    px-4 py-2.5 text-xs
                    text-[#E6DCD1]
                "
            >
                Exit preview
            </a>

            <MobilePortfolioHero />
        </main>
    );
}
