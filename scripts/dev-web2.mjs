// Starts the Web2 backend (port 8788) and the Vite frontend (port 5173) together.
import { spawn } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const children = [
  spawn(npm, ["run", "dev:web2", "-w", "backend"], { stdio: "inherit" }),
  spawn(npm, ["run", "dev", "-w", "frontend"], { stdio: "inherit" }),
];

let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) if (!child.killed) child.kill("SIGTERM");
  setTimeout(() => process.exit(code), 300);
}

for (const child of children) {
  child.on("exit", (code) => {
    if (code && code !== 0) stop(code);
  });
}
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
