import { handle } from "@hono/node-server/vercel";
import { createWebApp } from "../backend/src/web2/app";
import { openEnvStore } from "../backend/src/web2/store";

const app = createWebApp(openEnvStore("/tmp/agentkey-web2.json"));

export default handle(app);
