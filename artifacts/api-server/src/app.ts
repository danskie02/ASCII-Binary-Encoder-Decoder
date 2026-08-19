import { existsSync } from "node:fs";
import path from "node:path";
import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

// Built web client, relative to the bundled server at `dist/index.mjs`. When it
// is absent (i.e. local development, where Vite serves the client and proxies
// `/api` here) the server runs as an API-only process.
const publicDir = process.env["PUBLIC_DIR"]
  ? path.resolve(process.env["PUBLIC_DIR"])
  : path.resolve(
      import.meta.dirname,
      "../../ascii-binary-converter/dist/public",
    );

const indexHtml = path.join(publicDir, "index.html");
const hasClientBuild = existsSync(indexHtml);

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

if (hasClientBuild) {
  app.use(express.static(publicDir));

  // Client-side routing means unknown GET paths still have to return the shell.
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      next();
      return;
    }

    res.sendFile(indexHtml);
  });
} else {
  logger.warn(
    { publicDir },
    "No web client build found; serving the API only",
  );
}

export default app;
