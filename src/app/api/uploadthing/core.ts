import { createUploadthing, type FileRouter } from "uploadthing/next";

const f = createUploadthing();

export const ourFileRouter = {
  coverUploader: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Cover upload complete. URL:", file.url);
      return { url: file.url };
    }),

  pdfUploader: f({ pdf: { maxFileSize: "32MB", maxFileCount: 1 } })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("PDF upload complete. URL:", file.url);
      return { url: file.url };
    }),

  bookImageUploader: f({ image: { maxFileSize: "10MB", maxFileCount: 1 } })
    .onUploadComplete(async ({ file }) => {
      console.log("Book image upload complete. URL:", file.url);
      return { url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
