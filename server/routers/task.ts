import { z } from 'zod'
import { publicProcedure, router } from '../trpc'
import { supabase } from '@/lib/supabase'
import { notifyTaskCreated, notifyTaskAssigned, notifyTaskStatusChanged } from '@/lib/telegram'

const TaskInput = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  project: z.enum(['dayhaven', 'dzinr']),
  assignee: z.enum(['gideon', 'manus', 'sanchez', 'content-agent', 'research-agent']),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  cost_usd: z.number().min(0).optional().default(0),
  created_by: z.string().optional(),
})

const TaskUpdateInput = z.object({
  id: z.string().uuid(),
  status: z.enum(['backlog', 'todo', 'in_progress', 'done']).optional(),
  assignee: z.enum(['gideon', 'manus', 'sanchez', 'content-agent', 'research-agent']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  cost_usd: z.number().min(0).optional(),
  updated_by: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
})

export const taskRouter = router({
  list: publicProcedure
    .input(
      z.object({
        project: z.string().optional(),
        status: z.string().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      let query = supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (input?.project) {
        query = query.eq('payload->project', `"${input.project}"`)
      }

      if (input?.status) {
        query = query.eq('status', input.status)
      }

      const { data, error } = await query

      if (error) {
        console.error('Tasks list error:', error)
        return []
      }

      return (data || []).map((row: any) => ({
        id: row.id,
        title: row.payload.title,
        description: row.payload.description || '',
        status: row.status,
        project: row.payload.project,
        assignee: row.assigned_to,
        priority: row.payload.priority || 'medium',
        cost_usd: row.payload.cost_usd || 0,
        created_at: row.created_at,
        updated_at: row.updated_at,
        created_by: row.created_by,
        updated_by: row.updated_by,
      }))
    }),

  create: publicProcedure
    .input(TaskInput)
    .mutation(async ({ input }) => {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          source: 'dashboard',
          type: 'task',
          payload: {
            title: input.title,
            description: input.description || '',
            project: input.project,
            priority: input.priority,
            cost_usd: input.cost_usd,
          },
          status: 'backlog',
          assigned_to: input.assignee,
          created_by: input.created_by,
        })
        .select()
        .single()

      if (error) {
        console.error('Task create error:', error)
        throw new Error(error.message)
      }

      const task = {
        id: data.id,
        title: data.payload.title,
        description: data.payload.description,
        status: data.status,
        project: data.payload.project,
        assignee: data.assigned_to,
        priority: data.payload.priority,
        cost_usd: data.payload.cost_usd,
        created_at: data.created_at,
        updated_at: data.updated_at,
        created_by: data.created_by,
      }

      // Send telegram notification
      await notifyTaskCreated(task)

      return task
    }),

  update: publicProcedure
    .input(TaskUpdateInput)
    .mutation(async ({ input }) => {
      // Fetch current task first to detect changes
      const { data: current } = await supabase
        .from('tasks')
        .select('*')
        .eq('id', input.id)
        .single()

      if (!current) {
        throw new Error('Task not found')
      }

      const updatePayload: Record<string, unknown> = { updated_by: input.updated_by }

      // Build payload update
      if (input.title || input.description || input.priority || input.cost_usd !== undefined) {
        updatePayload.payload = {
          ...current.payload,
          ...(input.title && { title: input.title }),
          ...(input.description && { description: input.description }),
          ...(input.priority && { priority: input.priority }),
          ...(input.cost_usd !== undefined && { cost_usd: input.cost_usd }),
        }
      }

      if (input.status) {
        updatePayload.status = input.status
      }

      if (input.assignee) {
        updatePayload.assigned_to = input.assignee
      }

      const { data, error } = await supabase
        .from('tasks')
        .update(updatePayload)
        .eq('id', input.id)
        .select()
        .single()

      if (error) {
        console.error('Task update error:', error)
        throw new Error(error.message)
      }

      const task = {
        id: data.id,
        title: data.payload.title,
        description: data.payload.description,
        status: data.status,
        project: data.payload.project,
        assignee: data.assigned_to,
        priority: data.payload.priority,
        cost_usd: data.payload.cost_usd,
        created_at: data.created_at,
        updated_at: data.updated_at,
        created_by: data.created_by,
        updated_by: data.updated_by,
      }

      // Send notifications for specific changes
      if (input.status && input.status !== current.status) {
        await notifyTaskStatusChanged(task, current.status)
      }

      if (input.assignee && input.assignee !== current.assigned_to) {
        await notifyTaskAssigned(task, current.assigned_to)
      }

      return task
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', input.id)

      if (error) {
        console.error('Task delete error:', error)
        throw new Error(error.message)
      }

      return { success: true, deleted_id: input.id }
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('id', input.id)
        .single()

      if (error) {
        console.error('Task get error:', error)
        return null
      }

      if (!data) return null

      return {
        id: data.id,
        title: data.payload.title,
        description: data.payload.description,
        status: data.status,
        project: data.payload.project,
        assignee: data.assigned_to,
        priority: data.payload.priority,
        cost_usd: data.payload.cost_usd,
        created_at: data.created_at,
        updated_at: data.updated_at,
        created_by: data.created_by,
        updated_by: data.updated_by,
      }
    }),
})
