export const themeCookie = "theme";

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  const preference = `${themeCookie}=${dark ? "dark" : "light"}`;
  const secure = location.protocol === "https:" ? "; Secure" : "";

  try {
    document.cookie = `${preference}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  } catch {
    // With cookies disabled the current page still switches immediately.
  }
}

export function toggleTheme() {
  applyTheme(!document.documentElement.classList.contains("dark"));
}

export function migrateLegacyTheme() {
  try {
    const legacy = localStorage.getItem("pm-dark");
    if (legacy !== "true" && legacy !== "false") return;

    const hasTheme = () =>
      document.cookie
        .split("; ")
        .some((pair) => pair.startsWith(`${themeCookie}=`));

    if (!hasTheme()) applyTheme(legacy === "true");
    if (hasTheme()) localStorage.removeItem("pm-dark");
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
}
