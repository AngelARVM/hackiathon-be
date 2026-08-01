import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AI_PROVIDER } from './ai.constants';
import { GoogleAiProvider } from './providers/google-ai.provider';
import { AiService } from './ai.service';

@Module({
  providers: [
    GoogleAiProvider,
    {
      provide: AI_PROVIDER,
      inject: [ConfigService, GoogleAiProvider],
      useFactory: (
        configService: ConfigService,
        googleAiProvider: GoogleAiProvider,
      ) => {
        const provider = configService.get<string>('ai.provider') ?? 'google';

        switch (provider) {
          case 'google':
            return googleAiProvider;
          default:
            throw new Error(`Unsupported AI provider: ${provider}`);
        }
      },
    },
    AiService,
  ],
  exports: [AiService],
})
export class AiModule {}
