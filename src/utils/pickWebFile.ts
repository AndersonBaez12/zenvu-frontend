import type { UploadedFileInfo } from '../types/company';

/** Abre el selector de archivos del navegador y devuelve el archivo elegido (solo web). */
export function pickWebFile(accept: string): Promise<UploadedFileInfo | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = () => {
      const file = input.files?.[0];
      resolve(file ? { name: file.name, sizeBytes: file.size, mimeType: file.type } : null);
    };
    input.click();
  });
}
