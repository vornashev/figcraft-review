import {createRoot} from "react-dom/client";
import {Projects} from "./components/Projects";
import {App} from "./App";
import {connect} from "./actions";
import {exposeForTests} from "./testHooks";
import {syncStoredTheme} from "./theme";
import "./fonts.css";
import "./styles.css";

window.addEventListener("storage", syncStoredTheme);
const picker = location.pathname === "/projects";
createRoot(document.getElementById("root")!).render(picker ? <Projects /> : <App />);
if (!picker) connect();
exposeForTests();
