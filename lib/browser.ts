export function download(content: Blob | string, name: string, type = "text/plain") {
  const url = URL.createObjectURL(typeof content === "string" ? new Blob([content], { type }) : content);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function message(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export function readableSize(bytes: number) {
  return bytes >= 1048576
    ? (bytes / 1048576).toFixed(2) + " MB"
    : bytes >= 1024
      ? (bytes / 1024).toFixed(1) + " KB"
      : bytes + " B";
}

export async function decodeImage(file: File) {
  const url = URL.createObjectURL(file);
  const img = new Image();

  try {
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw Error();
    return img;
  } catch {
    URL.revokeObjectURL(url);
    throw Error("This browser could not read the image. Try a PNG, JPG, or WebP file.");
  }
}
