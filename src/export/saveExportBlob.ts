export async function saveExportBlob(blob: Blob, fileName: string, type: string, options: { share?: boolean } = {}) {
  const file = new File([blob], fileName, { type });
  if ((options.share ?? true) && navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] });
    return;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
