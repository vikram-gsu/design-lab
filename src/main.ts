import { mountApp } from "./app";
import "./styles.css";

const root = document.querySelector<HTMLElement>("#app");
if (!root) throw new Error("Design Lab needs an application root");

try {
  const dispose = mountApp(root);
  import.meta.hot?.dispose(dispose);
} catch (error) {
  console.error("Design Lab could not start", error);
  const heading = document.createElement("h1");
  heading.textContent = "The practice space could not open.";
  const message = document.createElement("p");
  message.textContent =
    "Reload the page. If the problem continues, check the local server and browser console.";
  root.replaceChildren(heading, message);
}
