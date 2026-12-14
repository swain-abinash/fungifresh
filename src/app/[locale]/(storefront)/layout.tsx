import { getCompanySettings } from "@/lib/queries";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CustomerPreferencesModal } from "@/components/preferences/CustomerPreferencesModal";
import { FloatingNavigationControls } from "@/components/navigation/FloatingNavigationControls";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getCompanySettings();

  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar
        text={settings.announcementText}
        active={settings.announcementActive}
        whatsappNumber={settings.whatsappNumber}
      />
      <Navbar
        companyName={settings.companyName}
        whatsappNumber={settings.whatsappNumber}
      />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer settings={settings} />
      <CustomerPreferencesModal />
      <FloatingNavigationControls whatsappNumber={settings.whatsappNumber} />
    </div>
  );
}
