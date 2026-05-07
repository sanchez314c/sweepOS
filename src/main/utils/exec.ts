import { execFile as cpExecFile, exec as cpExec } from 'child_process'
import { promisify } from 'util'

const execFileAsync = promisify(cpExecFile)
const execAsync = promisify(cpExec)

export async function safeExecFile(
  cmd: string,
  args: string[],
  options?: { timeout?: number; maxBuffer?: number }
): Promise<string> {
  const { stdout } = await execFileAsync(cmd, args, {
    timeout: options?.timeout ?? 15000,
    maxBuffer: options?.maxBuffer ?? 1024 * 1024 * 10
  })
  return stdout.trim()
}

export async function safeExec(
  command: string,
  options?: { timeout?: number }
): Promise<string> {
  const { stdout } = await execAsync(command, {
    timeout: options?.timeout ?? 15000,
    maxBuffer: 1024 * 1024 * 10
  })
  return stdout.trim()
}

export async function commandExists(cmd: string): Promise<boolean> {
  try {
    await execFileAsync('which', [cmd], { timeout: 3000 })
    return true
  } catch {
    return false
  }
}
