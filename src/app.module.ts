import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

@Module({
  imports: [
    UsersModule, 
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/test',
    ),
    ServeStaticModule.forRoot({rootPath: join(__dirname, '..', 'public'), exclude: ['/api*']}),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
