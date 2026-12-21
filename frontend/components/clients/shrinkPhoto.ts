/**
 * Resizes a phone photo in the browser before it is sent: quick on site data,
 * under the host's upload limit, and without the location hidden in the file.
 */
export async function shrinkPhoto(file: File) {
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error(`${file.name} could not be opened. Please use a JPG or PNG photo.`);
  });
  const draw = async (longest: number, quality: number) => {
    const scale = Math.min(1, longest / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const pen = canvas.getContext("2d")!;
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.imageSmoothingQuality = "high";
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (!blob) throw new Error(`${file.name} could not be prepared.`);
    return { blob, width: canvas.width, height: canvas.height };
  };
  const [full, thumb] = [await draw(1800, 0.82), await draw(720, 0.76)];
  picture.close();
  return { full, thumb };
}
