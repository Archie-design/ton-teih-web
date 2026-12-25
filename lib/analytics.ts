export const CONVERSION_EVENTS = [
  "line_click",
  "phone_click",
  "email_click",
  "inquiry_open",
] as const;

export type ConversionEventName = (typeof CONVERSION_EVENTS)[number];

/** 在背景記錄轉換事件。任何失敗都不影響訪客操作，因此刻意忽略錯誤。 */
export function trackEvent(name: ConversionEventName, machineId?: string) {
  try {
    const body = JSON.stringify({ name, path: window.location.pathname, machineId });
    // 點擊 LINE 或電話會離開頁面，sendBeacon 可避免請求被取消
    if (navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }))) {
      return;
    }
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // 忽略
  }
}
