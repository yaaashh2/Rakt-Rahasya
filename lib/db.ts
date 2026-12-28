import mongoose from 'mongoose'

export class DatabaseNotConfiguredError extends Error {
  constructor(message = 'MONGODB_URI is not configured') {
    super(message)
    this.name = 'DatabaseNotConfiguredError'
  }
}

interface MongooseCache {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache: MongooseCache | undefined
}

const cached: MongooseCache = global.__mongooseCache ?? {
  conn: null,
  promise: null,
}
global.__mongooseCache = cached

function resolveMongoUri(): string {
  const configured = process.env.MONGODB_URI?.trim()
  if (configured) return configured
  if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
    return 'mongodb://127.0.0.1:27017/rakt-rahasya'
  }
  throw new DatabaseNotConfiguredError(
    'Database is not configured. Add MONGODB_URI to your environment variables.'
  )
}

/**
 * Reuses a single Mongoose connection across warm Vercel serverless invocations.
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn
  }

  const uri = resolveMongoUri()

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        // Keep pool compact per serverless instance for Atlas Free (M0) connection limits.
        maxPoolSize: 5,
        // Allow idle serverless instances to scale down without holding open sockets.
        minPoolSize: 0,
        // Release idle sockets promptly between infrequent bursts.
        maxIdleTimeMS: 15000,
        // Fail fast when network, firewall, or paused-cluster checks block handshake.
        connectTimeoutMS: 5000,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 20000,
        dbName: process.env.MONGODB_DB || 'raktrahasya',
      })
      .catch((error) => {
        cached.promise = null
        throw error
      })
  }

  cached.conn = await cached.promise
  return cached.conn
}
