import { useEffect } from "react";
import toast from "react-hot-toast";

export function useNetworkErrors() {
  useEffect(() => {
    const handleRateLimit = () => {
      toast.error("Trop de requêtes. Veuillez patienter.", { id: "ratelimit" });
    };
    const handleUnavailable = () => {
      toast.error("Service temporairement indisponible. Réessayez plus tard.", { id: "unavailable" });
    };

    window.addEventListener("api:ratelimit", handleRateLimit);
    window.addEventListener("api:unavailable", handleUnavailable);

    return () => {
      window.removeEventListener("api:ratelimit", handleRateLimit);
      window.removeEventListener("api:unavailable", handleUnavailable);
    };
  }, []);
}
