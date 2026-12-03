import pdf from "../assets/file-icons/pdf.png";
import word from "../assets/file-icons/word.png";
import excel from "../assets/file-icons/excel.png";
import ppt from "../assets/file-icons/ppt.png";
import txt from "../assets/file-icons/txt.png";
import html from "../assets/file-icons/html.png";
import svg from "../assets/file-icons/svg.png";
import zip from "../assets/file-icons/zip.png";
import pic from "../assets/file-icons/pic.png";
import audio from "../assets/file-icons/audio.png";
import video from "../assets/file-icons/video.png";
import other from "../assets/file-icons/other.png";

const ICON_BY_EXT: Record<string, string> = {
  pdf,
  doc: word,
  docx: word,
  xls: excel,
  xlsx: excel,
  csv: excel,
  ppt,
  pptx: ppt,
  txt,
  md: txt,
  markdown: txt,
  log: txt,
  json: txt,
  html,
  htm: html,
  svg,
  zip,
  rar: zip,
  "7z": zip,
  tar: zip,
  gz: zip,
  jpg: pic,
  jpeg: pic,
  png: pic,
  gif: pic,
  webp: pic,
  bmp: pic,
  ico: pic,
  mp3: audio,
  wav: audio,
  m4a: audio,
  aac: audio,
  flac: audio,
  ogg: audio,
  mp4: video,
  mov: video,
  avi: video,
  mkv: video,
  webm: video,
};

export function getFileIcon(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return ICON_BY_EXT[ext] ?? other;
}
