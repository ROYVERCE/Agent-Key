import { createWebApp } from "../backend/src/web2/app.js";
import { openEnvStore } from "../backend/src/web2/store.js";
import { vercelHandler } from "../backend/src/web2/vercel.js";

const app = createWebApp(openEnvStore("/tmp/agentkey-web2.json"));

export default vercelHandler(app);
