import mongoose, { Schema } from 'mongoose'

const userSchema = new Schema(
  {
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    avatar: { type: String, default: '1' },
    age: { type: Number, required: true, min: 10, max: 100 },
    weight: { type: Number, required: true, min: 20, max: 300 },
    cycleLength: { type: Number, default: 28, min: 20, max: 45 },
    periodLength: { type: Number, default: 5, min: 1, max: 12 },
    lastPeriodDate: { type: Date, required: true },
    isGuest: { type: Boolean, default: false },
    preferences: {
      theme: { type: String, default: 'dark' },
      language: { type: String, default: 'en' },
      notifications: {
        periodReminder: { type: Boolean, default: true },
        ovulationReminder: { type: Boolean, default: true },
        waterReminder: { type: Boolean, default: true },
        selfCareReminder: { type: Boolean, default: true },
        productRefillReminder: { type: Boolean, default: false },
        reminderTime: { type: String, default: '09:00' },
      },
      privacy: {
        dataSharing: { type: Boolean, default: false },
        anonymousMode: { type: Boolean, default: true },
        locationSharing: { type: Boolean, default: false },
      },
    },
  },
  { timestamps: true }
)

const cycleLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    flowIntensity: { type: String, enum: ['light', 'medium', 'heavy'], required: true },
    // Mixed supports both flat client strings and legacy { type, severity } Express objects.
    symptoms: { type: [Schema.Types.Mixed], default: [] },
    notes: { type: String, default: '', maxlength: 2000 },
    selfCare: { type: [String], default: [] },
    selfCareActivities: { type: [Schema.Types.Mixed], default: [] },
    mood: { type: Schema.Types.Mixed, default: 'calm' },
  },
  { timestamps: true }
)
cycleLogSchema.index({ userId: 1, date: -1 })

const communityPostSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    content: { type: String, required: true, trim: true, maxlength: 3000 },
    category: {
      type: String,
      enum: ['question', 'questions', 'tip', 'tips', 'support', 'discussion'],
      required: true,
    },
    isAnonymous: { type: Boolean, default: true },
    likes: { type: Number, default: 0 },
    likedBy: { type: [Schema.Types.ObjectId], ref: 'User', default: [] },
    comments: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        content: { type: String, required: true },
        isAnonymous: { type: Boolean, default: true },
        likes: { type: Number, default: 0 },
      },
    ],
    tags: [String],
  },
  { timestamps: true }
)
communityPostSchema.index({ createdAt: -1 })

const reminderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['period', 'ovulation', 'water', 'self_care', 'custom'],
      default: 'custom',
    },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    message: { type: String, default: '', maxlength: 300 },
    time: { type: String, default: '09:00' },
    frequency: { type: String, enum: ['Daily', 'Weekly', 'Monthly'], default: 'Daily' },
    isActive: { type: Boolean, default: true },
    nextTrigger: { type: String, required: true },
  },
  { timestamps: true }
)
reminderSchema.index({ userId: 1, createdAt: -1 })

const resourceSchema = new Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['clinic', 'helpline', 'video', 'article'], required: true },
    location: {
      address: String,
      coordinates: { lat: Number, lng: Number },
    },
    contact: { phone: String, email: String, website: String },
    description: { type: String, required: true },
    category: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
    rating: { type: Number, min: 1, max: 5 },
  },
  { timestamps: true }
)

const educationModuleSchema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    category: {
      type: String,
      enum: ['hygiene', 'products', 'nutrition', 'stigma', 'health'],
      required: true,
    },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },
    estimatedTime: { type: Number, required: true },
    isInteractive: { type: Boolean, default: false },
    quiz: [
      {
        question: { type: String, required: true },
        options: [String],
        correctAnswer: { type: Number, required: true },
        explanation: { type: String, required: true },
      },
    ],
    resources: [String],
  },
  { timestamps: true }
)

export const User = mongoose.models.User || mongoose.model('User', userSchema)
export const CycleLog = mongoose.models.CycleLog || mongoose.model('CycleLog', cycleLogSchema)
export const CommunityPost =
  mongoose.models.CommunityPost || mongoose.model('CommunityPost', communityPostSchema)
export const Reminder = mongoose.models.Reminder || mongoose.model('Reminder', reminderSchema)
export const Resource = mongoose.models.Resource || mongoose.model('Resource', resourceSchema)
export const EducationModule =
  mongoose.models.EducationModule || mongoose.model('EducationModule', educationModuleSchema)

function toStringArray(items: unknown): string[] {
  if (!Array.isArray(items)) return []
  return items
    .map((item) => {
      if (typeof item === 'string') return item
      if (item && typeof item === 'object' && 'type' in item) {
        return String((item as { type: unknown }).type)
      }
      return ''
    })
    .filter(Boolean)
}

export function normalizeCycleLog(doc: Record<string, unknown>) {
  const rawMood = doc.mood
  const mood =
    typeof rawMood === 'string'
      ? rawMood
      : rawMood && typeof rawMood === 'object' && 'type' in rawMood
        ? String((rawMood as { type: unknown }).type)
        : 'calm'

  const selfCareFromMain = toStringArray(doc.selfCare)
  const selfCare =
    selfCareFromMain.length > 0 ? selfCareFromMain : toStringArray(doc.selfCareActivities)

  return {
    _id: String(doc._id),
    date:
      doc.date instanceof Date
        ? doc.date.toISOString()
        : new Date(String(doc.date)).toISOString(),
    flowIntensity: String(doc.flowIntensity || 'medium'),
    symptoms: toStringArray(doc.symptoms),
    mood,
    notes: typeof doc.notes === 'string' ? doc.notes : '',
    selfCare,
  }
}
