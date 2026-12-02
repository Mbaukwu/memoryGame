import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { PlayerForm } from "../components/Form/PlayerForm";
import { BootScreen } from "../components/Onboarding/BootScreen";
import { OnboardingScreen } from "../components/Onboarding/OnboardingScreen";
import Background from "../components/UI/Background";
import { useTrainerStore } from "../stores/trainerStore";
import { hasPageBooted, markPageBooted } from "../utils/bootState";

type HomeStep = "boot" | "welcome" | "setup";

export const HomePage = memo(() => {
  const location = useLocation();
  const replayIntro = Boolean(
    (location.state as { replayIntro?: boolean } | null)?.replayIntro
  );

  const hasHydrated = useTrainerStore((state) => state.hasHydrated);
  const hasSeenOnboarding = useTrainerStore((state) => state.hasSeenOnboarding);
  const completeOnboarding = useTrainerStore((state) => state.completeOnboarding);

  const [homeStep, setHomeStep] = useState<HomeStep>(() => {
    if (replayIntro) return "welcome";
    if (!hasPageBooted()) return "boot";
    return hasSeenOnboarding ? "setup" : "welcome";
  });

  const initializedHistoryRef = useRef(false);

  // Sync Home history steps so browser Back moves between related screens
  // (Boot <-> Welcome <-> Setup) instead of jumping out to unrelated pages
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!initializedHistoryRef.current) {
      initializedHistoryRef.current = true;
      if (replayIntro) {
        markPageBooted();
        window.history.replaceState({ mmStep: "setup" }, "", "/");
        window.history.pushState({ mmStep: "welcome" }, "", "/");
      } else {
        const currentStep: HomeStep = !hasPageBooted()
          ? "boot"
          : hasSeenOnboarding
            ? "setup"
            : "welcome";
        window.history.replaceState(
          { ...(window.history.state || {}), mmStep: currentStep },
          "",
          "/"
        );
      }
    }

    const onPopState = (event: PopStateEvent) => {
      const targetStep = (event.state as { mmStep?: HomeStep } | null)?.mmStep;
      if (targetStep === "boot" || targetStep === "welcome" || targetStep === "setup") {
        setHomeStep(targetStep);
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [replayIntro, hasSeenOnboarding]);

  const handleBootComplete = useCallback(() => {
    markPageBooted();
    const nextStep: HomeStep = hasSeenOnboarding ? "setup" : "welcome";
    if (typeof window !== "undefined") {
      window.history.replaceState({ mmStep: "boot" }, "", "/");
      window.history.pushState({ mmStep: nextStep }, "", "/");
    }
    setHomeStep(nextStep);
  }, [hasSeenOnboarding]);

  const handleContinueToSetup = useCallback(() => {
    completeOnboarding();
    if (typeof window !== "undefined") {
      window.history.pushState({ mmStep: "setup" }, "", "/");
    }
    setHomeStep("setup");
  }, [completeOnboarding]);

  if (homeStep === "boot") {
    return (
      <Background>
        <BootScreen skipBootDelay={hasPageBooted()} onComplete={handleBootComplete} />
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
      {homeStep === "welcome" ? (
        <OnboardingScreen onContinueToSetup={handleContinueToSetup} />
      ) : (
        <PlayerForm />
      )}
    </Background>
  );
});
