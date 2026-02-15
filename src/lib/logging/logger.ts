type LogLevel = "INFO" | "ERROR"

function log(level: LogLevel, message: string, meta?: Record<string, unknown>) {
  console.log(
    JSON.stringify({
      level,
      message,
      meta,
      timestamp: new Date().toISOString(),
    })
  )
}

export function logInfo(message: string, meta?: Record<string, unknown>) {
  log("INFO", message, meta)
}

export function logError(message: string, meta?: Record<string, unknown>) {
  log("ERROR", message, meta)
}
