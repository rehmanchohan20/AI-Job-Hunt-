import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AiService } from "./ai.service";
import { AI_PROVIDER } from "./ai.types";
import { OpenAiProvider } from "./providers/openai.provider";
import { SafeLocalAiProvider } from "./providers/safe-local.provider";

@Module({
  providers: [
    {
      provide: AI_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const provider = config.get<string>("AI_PROVIDER", "openai");
        const hasOpenAiKey = Boolean(config.get<string>("OPENAI_API_KEY"));
        if (provider === "openai" && hasOpenAiKey) {
          return new OpenAiProvider(config);
        }
        if (config.get<boolean>("ALLOW_LOCAL_AI_FALLBACK", false) || provider === "local") {
          return new SafeLocalAiProvider();
        }
        throw new Error("OpenAI API key is required when local AI fallback is disabled.");
      }
    },
    AiService
  ],
  exports: [AiService]
})
export class AiModule {}
