// Globals used by the Cloudflare Turnstile widget (https://developers.cloudflare.com/turnstile/).
export {};

declare global {
  interface Window {
    turnstile?: {
      render(
        container: string | HTMLElement,
        options: { sitekey: string; callback?: string; "expired-callback"?: string }
      ): string | undefined;
      reset(widget?: string | HTMLElement): void;
    };
    onTurnstileSuccess?: (token: string) => void;
    onTurnstileExpired?: () => void;
  }
}
