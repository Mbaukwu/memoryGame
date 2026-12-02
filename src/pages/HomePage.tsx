import { memo } from "react";
import { PlayerForm } from "../components/Form/PlayerForm";
import { OnboardingScreen } from "../components/Onboarding/OnboardingScreen";
import Background from "../components/UI/Background";
import { useTrainerStore } from "../stores/trainerStore";

export const HomePage = memo(() => {
  const hasHydrated = useTrainerStore((state) => state.hasHydrated);
  const hasSeenOnboarding = useTrainerStore((state) => state.hasSeenOnboarding);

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
