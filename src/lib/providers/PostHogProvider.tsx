"use client";

import posthog from "posthog-js";
import { PostHogProvider as PHProvider } from "posthog-js/react";
import { ReactNode, useEffect, useSyncExternalStore } from "react";

import { HStack } from "@/components/features/Flex";
import { Button } from "@/components/ui/button";
import { storageGet, storageSet, storageSubscribe } from "@/lib/data/local";

const getSnapshot = () => storageGet<boolean>("showBanner") ?? true;
const getServerSnapshot = () => false;

const ConsentBanner = () => {
  const showBanner = useSyncExternalStore(storageSubscribe, getSnapshot, getServerSnapshot);

  const handleChoice = async (choice: boolean) => {
    if (choice) {
      posthog.opt_in_capturing();
    } else {
      posthog.opt_out_capturing(); // Default if unsent anyway
    }
    storageSet("showBanner", false);
    window.dispatchEvent(new Event("storage")); // Triggers useSyncExternalStore to re-render
  };

  return (
    showBanner && (
      <>
        <div
          className="max-w-100 bg-accent-dark fixed right-0 bottom-0 m-10 p-4 border rounded-lg z-11"
          data-testid="privacy-banner"
        >
          <div className="text-white">
            <h2>Privacy Notice</h2>
            <small>
              We use cookies and similar technologies to analyze site performance and fix bugs. This helps us improve
              our service. You can change your choice at any time. For more information, please see our&nbsp;
              <a
                href="/privacy-policy" // This exists in prod if our domain root is `byums-mentoring.byu.edu`.
                className="underline hover:text-theme-accent"
              >
                Privacy Policy
              </a>
              .
            </small>
          </div>
          <HStack className="mt-2">
            <Button
              size="fill"
              onClick={() => handleChoice(true)}
            >
              Yes
            </Button>
            <Button
              size="fill"
              variant="ghost"
              className="border border-gray-400"
              data-testid="privacy-banner-no-button"
              onClick={() => handleChoice(false)}
            >
              <span className="text-white">No</span>
            </Button>
          </HStack>
        </div>
      </>
    )
  );
};

/**
Provider for PostHog tracking, including the consent banner.
It relies on the UserContext to know whether preferences can be stored on the server.
When the user is logged out, the consent choice is only persisted locally.
 */
const PostHogProvider = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) {
      return;
    }

    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY as string, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      person_profiles: "identified_only",
      defaults: "2025-05-24",
      opt_out_capturing_by_default: true,
      opt_in_site_apps: true
    });
  }, []);

  return (
    <PHProvider client={posthog}>
      {children}
      <ConsentBanner />
    </PHProvider>
  );
};

export { PostHogProvider };
