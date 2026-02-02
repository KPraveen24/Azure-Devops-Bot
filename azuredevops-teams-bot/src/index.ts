import restify from "restify";
import { BotFrameworkAdapter } from "botbuilder";
import { DevOpsBot } from "./bot";
import dotenv from "dotenv";

dotenv.config();

const server = restify.createServer();
server.listen(process.env.PORT || 3978, () => {
  console.log(`✅ Bot listening on port ${process.env.PORT || 3978}`);
});

const adapter = new BotFrameworkAdapter({
  appId: process.env.MicrosoftAppId,
  appPassword: process.env.MicrosoftAppPassword,
});

const bot = new DevOpsBot();

// ✅ FIX: async handler for Restify v11+
server.post("/api/messages", async (req, res) => {
  await adapter.processActivity(req, res, async (context) => {
    await bot.run(context);
  });
});
