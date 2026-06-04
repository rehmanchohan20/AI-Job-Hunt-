import { Module } from "@nestjs/common";
import { DocumentGeneratorService } from "./document-generator.service";
import { StorageService } from "./storage.service";

@Module({
  providers: [StorageService, DocumentGeneratorService],
  exports: [StorageService, DocumentGeneratorService]
})
export class StorageModule {}
