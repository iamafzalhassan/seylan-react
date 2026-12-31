import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import { createBankApi } from "@/api/bankApi";
import { App } from "@/app/App";

import "@/styles/fonts.css";
import "@/styles/tokens.css";
import "@/styles/base.css";

const root = document.getElementById("root");

if (!root) throw new Error("The page has no #root element");

createRoot(root).render(<StrictMode><App api={createBankApi()} /></StrictMode>);
