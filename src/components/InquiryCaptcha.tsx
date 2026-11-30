import { useEffect, useRef } from "react";
import "altcha";
import "./inquiry-captcha.css";

export function InquiryCaptcha({ onChange }: { onChange: (payload: string) => void }) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const widget = ref.current;
    if (!widget) return;
    const listener = (event: Event) => {
      const { state, payload } = (event as AltchaStateChangeEvent).detail;
      onChange(state === "verified" ? payload ?? "" : "");
    };
    widget.addEventListener("statechange", listener);
    return () => widget.removeEventListener("statechange", listener);
  }, [onChange]);
  return <div className="inquiry-captcha"><altcha-widget
    ref={ref}
    challengeurl={`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/save-inquiry`}
    name="captcha"
    hidefooter
  /></div>;
}