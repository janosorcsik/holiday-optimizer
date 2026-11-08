import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { LazyMotion, MotionConfig } from "framer-motion";
import "@fontsource-variable/mona-sans/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import "./styles.css";
import App from "./App.jsx";

const loadMotionFeatures = () =>
  import("./lib/motionFeatures.js").then((mod) => mod.default);

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* Features load in a separate chunk; strict guards against full motion.* imports sneaking back in. */}
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </LazyMotion>
  </StrictMode>,
);
