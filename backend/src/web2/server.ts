import { serve } from "@hono/node-server";
import { resolve } from "node:path";
import { createWebApp } from "./app";
import { openEnvStore } from "./store";

const localFile = resolve(process.env.AGENTKEY_DATA_FILE ?? new URL("../../data/web2.json", import.meta.url).pathname);
const port = Number(process.env.PORT ?? 8788);
const store = openEnvStore(localFile);
const app = createWebApp(store);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`AGENTKEY web app on http://localhost:${info.port}`);
  const remote = Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) && !process.env.AGENTKEY_DATA_FILE;
  console.log(remote ? "Accounts and agents are stored in Upstash Redis" : `Accounts and agents are stored in ${process.env.AGENTKEY_DATA_FILE ?? localFile}`);
});
