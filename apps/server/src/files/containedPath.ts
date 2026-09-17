import { realpath } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";

export const isContainedPath = (root: string, candidate: string): boolean => {
  const path = relative(root, candidate);
  return path !== "" && !path.startsWith("..") && !isAbsolute(path);
};

export const resolveContainedExistingPath = async (
  root: string,
  requestedPath: string,
): Promise<string | null> => {
  if (!requestedPath || isAbsolute(requestedPath)) {
    return null;
  }
  const rootPath = await realpath(root);
  const candidate = resolve(rootPath, requestedPath);
  if (!isContainedPath(rootPath, candidate)) {
    return null;
  }
  try {
    const actual = await realpath(candidate);
    return isContainedPath(rootPath, actual) ? actual : null;
  } catch {
    return null;
  }
};
