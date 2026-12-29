const MAX_SIDE = 800;
const QUALITY = 0.82;

// Makes a photo at most 800 pixels wide or high and saves it as JPG, so it loads quickly on the shopping list.
export async function shrinkPhoto(file) {
  let picture;
  try {
    picture = await createImageBitmap(file);
  } catch {
    throw new Error('This file is not a photo we can open. Please choose a JPG, PNG or WebP.');
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('This photo could not be prepared. Please try another one.'))), 'image/jpeg', QUALITY);
  });
}
