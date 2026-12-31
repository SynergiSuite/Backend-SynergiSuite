import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';
import { EjsAdapter } from '@nestjs-modules/mailer/dist/adapters/ejs.adapter';
import { join } from 'path';
import { existsSync } from 'fs';

@Module({
  imports: [
    ConfigModule.forRoot(),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const devPath = join(__dirname, 'templates');
        const prodPath = join(__dirname, '../../mailer/templates');
        const templateDir = existsSync(devPath) ? devPath : prodPath;
        const port = Number(configService.get('MAILER_PORT') ?? 587);
        const secure =
          configService.get<string>('SMTP_SECURE') ?? String(port === 465);
        const user =
          configService.get<string>('SMTP_USER') ||
          configService.get<string>('MAILER_USERNAME');

        return {
          transport: {
            host: configService.get('MAILER_HOST') || 'smtp.gmail.com',
            port,
            secure: secure === 'true',
            requireTLS: secure !== 'true',
            auth: {
              user,
              pass: configService.get('MAILER_PASSWORD'),
            },
          },
          defaults: {
            from: configService.get('MAIL_SENDER') || user,
          },
          template: {
            dir: templateDir, // Path to your templates folder
            adapter: new EjsAdapter(), // Template engine adapter
            options: {
              strict: false,
            },
          },
        };
      },
    }),
  ],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
