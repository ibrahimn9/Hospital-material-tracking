/** The file name a response suggests (Content-Disposition), else the fallback. */
export const fileNameOf = (headers, fallback) => {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(headers?.["content-disposition"] ?? "");
  return match ? decodeURIComponent(match[1]) : fallback;
};

/** Hands a file to the browser as a download. */
export const saveFile = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
