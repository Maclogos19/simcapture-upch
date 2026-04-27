"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { ScContainer } from "@/components/ui/ScContainer";
import { ScHeader } from "@/components/ui/ScHeader";
import { ScBottomNav } from "@/components/ui/ScBottomNav";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { SplashScreen } from "@/components/ui/SplashScreen";
import { useGetNotifications } from "@/hooks/useNotifications";
import { useActiveTab } from "@/hooks/useActiveTab";

export default function MobileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { unreadCount } = useGetNotifications(5);
  const activeTab = useActiveTab();
  const pathname = usePathname();
  const isRecordingScreen = pathname?.includes("/grabacion");

  if (isRecordingScreen) {
    return (
      <ScContainer>
        <SplashScreen />
        <main className="flex-1 overflow-hidden">{children}</main>
      </ScContainer>
    );
  }

  return (
    <ScContainer>
      <SplashScreen />
      <ScHeader />
      <OfflineBanner />
      <main className="flex-1 overflow-y-auto pb-24 hide-scrollbar">
        <AnimatePresence mode="wait">
          <React.Fragment key={pathname}>
            {children}
          </React.Fragment>
        </AnimatePresence>
      </main>
      <ScBottomNav activeTab={activeTab} notificationCount={unreadCount} />
    </ScContainer>
  );
}
