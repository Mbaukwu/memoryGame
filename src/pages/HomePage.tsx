import { memo, useState } from "react";
import { PlayerForm } from "../components/Form/PlayerForm";
import { BootScreen } from "../components/Onboarding/BootScreen";
import { OnboardingScreen } from "../components/Onboarding/OnboardingScreen";
import Background from "../components/UI/Background";
import { useTrainerStore } from "../stores/trainerStore";

export const HomePage = memo(() => {
  const hasHydrated = useTrainerStore((state) => state.hasHydrated);
  const hasSeenOnboarding = useTrainerStore((state) => state.hasSeenOnboarding);

  const [hasBootedThisSession, setHasBootedThisSession] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return sessionStorage.getItem("mm_booted") === "1";
    } catch {
      return true;
    }
  });

  if (!hasBootedThisSession) {
    return (
      <Background>
        <BootScreen onComplete={() => setHasBootedThisSession(true)} />
      </Background>
    );
  }

  if (!hasHydrated) {
    return (
      <Background>
        <div className="min-h-[100dvh]" />
      </Background>
    );
  }

  return (
    <Background>
      {hasSeenOnboarding ? <PlayerForm /> : <OnboardingScreen />}
    </Background>
  );
});
