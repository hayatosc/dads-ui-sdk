export function runOxlintVize(args: readonly string[]): Promise<{
  stdout: string;
  stderr: string;
  status: number;
}>;
