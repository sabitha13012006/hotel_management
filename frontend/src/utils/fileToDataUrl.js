// Temporary helper for Module 4 so uploaded images survive navigation in Redux memory
// before Module 8 replaces this with real backend uploads via FormData.
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}
