import type { NextApiRequest, NextApiResponse } from "next";
import formidable, { File as FormidableFile } from "formidable";
import unzipper from "unzipper";
import fs from "fs";
import path from "path";
import os from "os";
import { checkElfAlignment } from "@/lib/parseElf";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Metode tidak didukung." });
  }

  let tempDir: string | null = null;

  try {
    tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "aabcheck-"));

    const uploadedBundle = await parseUpload(req, tempDir);
    const aabPath = uploadedBundle.filepath;

    await fs
      .createReadStream(aabPath)
      .pipe(unzipper.Extract({ path: tempDir }))
      .promise();

    const soFiles = await findSharedObjects(tempDir);

    if (soFiles.length === 0) {
      return res.status(200).json({
        results: [],
        message: "Tidak ditemukan berkas .so di dalam bundle.",
      });
    }

    const results = soFiles.map((soPath) => {
      const result = checkElfAlignment(soPath);
      return {
        ...result,
        file: path.relative(tempDir!, result.file) || path.basename(result.file),
      };
    });

    return res.status(200).json({ results });
  } catch (error) {
    console.error("Upload processing failed:", error);
    return res
      .status(500)
      .json({ error: "Gagal memproses file, silakan coba lagi." });
  } finally {
    if (tempDir) {
      await cleanupTempDirectory(tempDir);
    }
  }
}

async function parseUpload(req: NextApiRequest, uploadDir: string) {
  const form = formidable({
    multiples: false,
    uploadDir,
    keepExtensions: true,
  });

  return new Promise<FormidableFile>((resolve, reject) => {
    form.parse(req, (err, _fields, files) => {
      if (err) {
        return reject(err);
      }

      const uploaded = files.file;
      const file = Array.isArray(uploaded) ? uploaded[0] : uploaded;

      if (!file) {
        return reject(new Error("Tidak ada file AAB yang dipilih."));
      }

      resolve(file);
    });
  });
}

async function findSharedObjects(dir: string, matches: string[] = []) {
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await findSharedObjects(fullPath, matches);
    } else if (entry.name.endsWith(".so")) {
      matches.push(fullPath);
    }
  }

  return matches;
}

async function cleanupTempDirectory(dir: string) {
  try {
    await fs.promises.rm(dir, { recursive: true, force: true });
  } catch {
    // Ignore clean-up errors
  }
}
