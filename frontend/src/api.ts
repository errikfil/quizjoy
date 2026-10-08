import axios from "axios";
export const api = axios.create({ baseURL: "/api", timeout: 12000 });
export function message(error: unknown): string {
  if (axios.isAxiosError(error))
    return (
      error.response?.data?.message ||
      "Δεν μπορέσαμε να επικοινωνήσουμε με τον server. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά."
    );
  const text =
    error instanceof Error ? error.message : "Κάτι πήγε στραβά. Δοκίμασε ξανά.";
  return text.includes("HubException:")
    ? text.split("HubException:").pop()!.trim()
    : text;
}
export function owners(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem("quizjoy-owners") || "{}");
  } catch {
    return {};
  }
}
export function rememberOwner(id: string, token: string) {
  localStorage.setItem(
    "quizjoy-owners",
    JSON.stringify({ ...owners(), [id]: token }),
  );
}
