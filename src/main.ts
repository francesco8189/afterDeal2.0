import { startRouter } from "./router";
import "./style.css";
import { initSidebarToggle } from "./utility/sidebarToggle";
import { initDropdowns } from "./utility/dropdown";
import { initWindowControls } from "./utility/windowControls";
import { initI18n } from "./i18n";
import { initLanguageDropdown } from "./utility/languageDropdown";



startRouter();
initWindowControls({ enableDoubleClickToMaximize: true });
initSidebarToggle();
initDropdowns(document.querySelector(".sidebar") ?? document);
initI18n();
initLanguageDropdown();
