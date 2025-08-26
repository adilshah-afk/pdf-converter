import fs from "fs";

export const cleanupFiles = (filePaths) => {
  filePaths.forEach((path) => {
    fs.unlink(path, (err) => {
      if (err) console.error("Failed to delete", path);
    });
  });
};
