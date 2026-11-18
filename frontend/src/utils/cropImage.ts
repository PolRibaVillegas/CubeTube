export type CroppedAreaPixels = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('No se ha podido cargar la imagen para recortar.'));
    image.src = source;
  });
}

export async function getCroppedImageFile(
  source: string,
  cropArea: CroppedAreaPixels,
  fileName = 'avatar.webp'
): Promise<File> {
  const image = await loadImage(source);
  const canvas = document.createElement('canvas');
  const outputSize = 512;
  canvas.width = outputSize;
  canvas.height = outputSize;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('No se puede procesar la imagen en este navegador.');

  context.beginPath();
  context.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2);
  context.clip();
  context.drawImage(
    image,
    cropArea.x,
    cropArea.y,
    cropArea.width,
    cropArea.height,
    0,
    0,
    outputSize,
    outputSize
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => result ? resolve(result) : reject(new Error('No se ha podido generar la imagen recortada.')),
      'image/webp',
      0.92
    );
  });

  return new File([blob], fileName.replace(/\.[^.]+$/, '.webp'), {
    type: 'image/webp',
  });
}
