import { startRouter } from "./router";
import "./style.css";
import { initSidebarToggle } from "./utility/sidebarToggle";
import { initDropdowns } from "./utility/dropdown";
import { initWindowControls } from "./utility/windowControls";




startRouter();
initWindowControls({ enableDoubleClickToMaximize: true });
initSidebarToggle();
initDropdowns(document.querySelector(".sidebar") ?? document);
