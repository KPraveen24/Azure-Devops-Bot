import { ActivityHandler, MessageFactory } from "botbuilder";
import { listPipelines, triggerPipeline } from "./services/azureDevOpsService";
import { documentMap } from "./services/documentMap";

export class DevOpsBot extends ActivityHandler {
  constructor() {
    super();

    this.onMessage(async (context, next) => {
      const text = context.activity.text.trim().toLowerCase();

      if (text.startsWith("list pipelines")) {
        const pipelines = await listPipelines();
        await context.sendActivity(
          `🧩 Available Pipelines:\n${pipelines.map((p: any) => `• ${p}`).join("\n")}`
        );

      } else if (text.startsWith("list docs")) {
        const [, , pipelineName] = text.split(" ");
        const docs = documentMap[pipelineName] || [];
        if (docs.length === 0)
          await context.sendActivity(`No documents found for ${pipelineName}`);
        else
          await context.sendActivity(
            `📄 Documents for *${pipelineName}*:\n${docs.map(d => `• ${d}`).join("\n")}`
          );

      } else if (text.startsWith("trigger")) {
        const [, pipelineName, docName] = text.split(" ");
        const result = await triggerPipeline(pipelineName);
        await context.sendActivity(
          `✅ Triggered pipeline *${pipelineName}* for document *${docName || "N/A"}*.\nBuild ID: ${result.id}`
        );

      } else {
        await context.sendActivity(
          `💡 Commands:\n• list pipelines\n• list docs [pipeline]\n• trigger [pipeline] [doc]`
        );
      }

      await next();
    });
  }
}
