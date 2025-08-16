import { pgTable, text, timestamp, uuid, integer } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Papers table
export const papers = pgTable('papers', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  course: text('course').notNull(),
  year: integer('year').notNull(),
  uploadedBy: uuid('uploaded_by').notNull().references(() => users.id),
  fileUrl: text('file_url'), // Supabase storage URL
  fileName: text('file_name'),
  fileSize: integer('file_size'),
  processingStatus: text('processing_status').default('pending'), // pending, processing, completed, failed
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Questions table
export const questions = pgTable('questions', {
  id: uuid('id').primaryKey().defaultRandom(),
  text: text('text').notNull(),
  paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
  orderIndex: integer('order_index').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  papers: many(papers),
}))

export const papersRelations = relations(papers, ({ one, many }) => ({
  uploadedBy: one(users, {
    fields: [papers.uploadedBy],
    references: [users.id],
  }),
  questions: many(questions),
}))

export const questionsRelations = relations(questions, ({ one }) => ({
  paper: one(papers, {
    fields: [questions.paperId],
    references: [papers.id],
  }),
}))

// Export types
export type User = typeof users.$inferSelect
export type InsertUser = typeof users.$inferInsert
export type Paper = typeof papers.$inferSelect
export type InsertPaper = typeof papers.$inferInsert
export type Question = typeof questions.$inferSelect
export type InsertQuestion = typeof questions.$inferInsert
