export interface PreparedImage {
  dataUrl: string;
  width: number;
  height: number;
  sizeKB: number;
  originalName: string;
}

const MAX_DIMENSION = 2048;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("无法解析该图片文件，请尝试其他 JPG 或 PNG 图片。"));
    img.src = src;
  });
}

function estimateDataUrlKB(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] || "";
  return Math.max(1, Math.round((base64.length * 3) / 4 / 1024));
}

export async function prepareImageForAnalysis(file: File): Promise<PreparedImage> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("读取图片失败"));
    };
    reader.onerror = () => reject(new Error("读取图片失败"));
    reader.readAsDataURL(file);
  });

  const img = await loadImageElement(rawDataUrl);
  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  const needsResize =
    targetWidth > MAX_DIMENSION ||
    targetHeight > MAX_DIMENSION ||
    file.size > 3.5 * 1024 * 1024;

  if (!needsResize) {
    return {
      dataUrl: rawDataUrl,
      width: targetWidth,
      height: targetHeight,
      sizeKB: Math.max(1, Math.round(file.size / 1024)),
      originalName: file.name,
    };
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(targetWidth, targetHeight));
  targetWidth = Math.max(1, Math.round(targetWidth * scale));
  targetHeight = Math.max(1, Math.round(targetHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      dataUrl: rawDataUrl,
      width: img.naturalWidth,
      height: img.naturalHeight,
      sizeKB: Math.round(file.size / 1024),
      originalName: file.name,
    };
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.88);
  return {
    dataUrl: compressedDataUrl,
    width: targetWidth,
    height: targetHeight,
    sizeKB: estimateDataUrlKB(compressedDataUrl),
    originalName: file.name,
  };
}

export async function rotateImageDataUrl(
  dataUrl: string,
  degrees: 90 | -90
): Promise<{ dataUrl: string; width: number; height: number; sizeKB: number }> {
  const img = await loadImageElement(dataUrl);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const canvas = document.createElement("canvas");
  canvas.width = h;
  canvas.height = w;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { dataUrl, width: w, height: h, sizeKB: estimateDataUrlKB(dataUrl) };
  }

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.drawImage(img, -w / 2, -h / 2);

  const rotated = canvas.toDataURL("image/jpeg", 0.9);
  return {
    dataUrl: rotated,
    width: canvas.width,
    height: canvas.height,
    sizeKB: estimateDataUrlKB(rotated),
  };
}

export async function createThumbnailDataUrl(
  dataUrl: string,
  maxWidth = 360
): Promise<string> {
  const img = await loadImageElement(dataUrl);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const scale = Math.min(1, maxWidth / Math.max(w, h));
  const tw = Math.max(1, Math.round(w * scale));
  const th = Math.max(1, Math.round(h * scale));

  const canvas = document.createElement("canvas");
  canvas.width = tw;
  canvas.height = th;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;

  ctx.drawImage(img, 0, 0, tw, th);
  return canvas.toDataURL("image/jpeg", 0.72);
}
