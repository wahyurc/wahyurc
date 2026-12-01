import { Config } from "@remotion/cli/config";

// Semua aset (gambar, audio, font) dibaca dari folder ../assets
Config.setPublicDir("assets");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setConcurrency(4);
Config.setBrowserExecutable(process.env.REMOTION_BROWSER ?? null);
