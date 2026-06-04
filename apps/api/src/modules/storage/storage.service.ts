import { createReadStream, promises as fs } from "fs";
import { basename, extname, join, normalize } from "path";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { v2 as cloudinary } from "cloudinary";

type UploadInput = {
  buffer: Buffer;
  fileName: string;
  folder: string;
  mimeType: string;
};

@Injectable()
export class StorageService {
  private readonly uploadRoot: string;

  constructor(private readonly config: ConfigService) {
    this.uploadRoot = this.resolveUploadRoot();
    if (this.hasCloudinaryConfig()) {
      cloudinary.config({
        cloud_name: this.config.get<string>("CLOUDINARY_CLOUD_NAME"),
        api_key: this.config.get<string>("CLOUDINARY_API_KEY"),
        api_secret: this.config.get<string>("CLOUDINARY_API_SECRET")
      });
    }
  }

  async uploadBuffer(input: UploadInput): Promise<string> {
    if (this.hasCloudinaryConfig()) {
      return this.uploadToCloudinary(input);
    }

    const safeFolder = input.folder.replace(/[^a-zA-Z0-9-_]/g, "-");
    const safeFileName = `${Date.now()}-${basename(input.fileName).replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const directory = join(this.uploadRoot, safeFolder);
    await fs.mkdir(directory, { recursive: true });
    const filePath = join(directory, safeFileName);
    await fs.writeFile(filePath, input.buffer);
    return `local://${safeFolder}/${safeFileName}`;
  }

  async readLocalFile(fileUrl: string) {
    const localPath = this.toLocalPath(fileUrl);
    const fileName = basename(localPath);
    return {
      stream: createReadStream(localPath),
      fileName,
      extension: extname(fileName).replace(".", "")
    };
  }

  isLocalUrl(fileUrl: string) {
    return fileUrl.startsWith("local://");
  }

  private async uploadToCloudinary(input: UploadInput): Promise<string> {
    return new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        {
          folder: `global-autoapply-ai/${input.folder}`,
          resource_type: "raw",
          use_filename: true,
          unique_filename: true,
          filename_override: input.fileName
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error("Cloudinary upload failed."));
            return;
          }
          resolve(result.secure_url);
        }
      );

      upload.end(input.buffer);
    });
  }

  private hasCloudinaryConfig() {
    return Boolean(
      this.config.get<string>("CLOUDINARY_CLOUD_NAME") &&
        this.config.get<string>("CLOUDINARY_API_KEY") &&
        this.config.get<string>("CLOUDINARY_API_SECRET")
    );
  }

  private toLocalPath(fileUrl: string) {
    if (!this.isLocalUrl(fileUrl)) {
      throw new Error("Only local storage URLs can be read from disk.");
    }
    const relative = fileUrl.replace("local://", "");
    const resolved = normalize(join(this.uploadRoot, relative));
    if (!resolved.startsWith(this.uploadRoot)) {
      throw new Error("Invalid local file URL.");
    }
    return resolved;
  }

  private resolveUploadRoot() {
    const cwd = process.cwd();
    return cwd.endsWith("apps\\api") || cwd.endsWith("apps/api")
      ? join(cwd, "uploads")
      : join(cwd, "apps", "api", "uploads");
  }
}
