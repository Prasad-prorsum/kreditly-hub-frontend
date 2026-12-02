import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./Store/Redux/Store.ts";
import { SessionProvider } from "./Store/session.tsx";

import App from "./App.tsx";
import "./Styles/styles.css";
import { ProfileCompletionProvider } from "./Store/Context/ProfileCompletionContext.tsx";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Failed to find the root element");
}

createRoot(rootElement).render(
  <StrictMode>
    <Provider store={store}>
      <SessionProvider>
        <ProfileCompletionProvider>
          <App />
        </ProfileCompletionProvider>
      </SessionProvider>
    </Provider>
  </StrictMode>
);