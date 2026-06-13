import { useEffect } from "react";
import { useThemeStore } from "./stores/themeStore";
import { useAuthListener } from "./hooks/useAuthListener";
import { useAuthSession } from "./hooks/useAuthSession";
import { useNetworkErrors } from "./hooks/useNetworkErrors";
import { Toaster } from "react-hot-toast";
import { AppRouter } from "./router";

function App() {
  useAuthListener();
  useAuthSession();
  useNetworkErrors();
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { borderRadius: "12px", fontSize: "14px" },
        }}
      />
      <AppRouter />
    </>
  );
}

export default App;
