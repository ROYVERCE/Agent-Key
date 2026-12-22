import { handle } from "@hono/node-server/vercel";
import { createWebApp } from "../backend/src/web2/app.js";
import { openEnvStore } from "../backend/src/web2/store.js";

const app = createWebApp(openEnvStore("/tmp/agentkey-web2.json"));

export default handle(app);
