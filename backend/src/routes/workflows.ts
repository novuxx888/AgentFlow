import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db, { initializeDatabase } from '../db';
import { parseWorkflow, serializeWorkflow, parseExecution, parseExecutionStep } from '../types/db';
import { ExecutionEngine } from '../engine/executor';
import type { Workflow, Execution, ExecutionStep } from '../../../shared/types';

const router = Router();

// Initialize database on startup
initializeDatabase();

// GET /api/workflows - List all workflows
router.get('/', (_req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM workflows ORDER BY updated_at DESC').all();
    const workflows = rows.map((row: unknown) => parseWorkflow(row as any));
    res.json({ success: true, data: workflows });
  } catch (error) {
    console.error('Error listing workflows:', error);
    res.status(500).json({ success: false, error: 'Failed to list workflows' });
  }
});

// GET /api/workflows/:id - Get a specific workflow
router.get('/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM workflows WHERE id = ?').get(req.params.id);
    if (!row) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }
    const workflow = parseWorkflow(row as any);
    res.json({ success: true, data: workflow });
  } catch (error) {
    console.error('Error getting workflow:', error);
    res.status(500).json({ success: false, error: 'Failed to get workflow' });
  }
});

// POST /api/workflows - Create a new workflow
router.post('/', (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ success: false, error: 'Name is required' });
    }

    const id = `wf_${uuidv4().substring(0, 8)}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO workflows (id, name, description, nodes, edges, created_at, updated_at)
      VALUES (?, ?, ?, '[]', '[]', ?, ?)
    `).run(id, name, description || null, now, now);

    const row = db.prepare('SELECT * FROM workflows WHERE id = ?').get(id);
    const workflow = parseWorkflow(row as any);
    
    res.status(201).json({ success: true, data: workflow });
  } catch (error) {
    console.error('Error creating workflow:', error);
    res.status(500).json({ success: false, error: 'Failed to create workflow' });
  }
});

// PUT /api/workflows/:id - Update a workflow
router.put('/:id', (req, res) => {
  try {
    const { name, description, nodes, edges } = req.body;
    const workflowId = req.params.id;

    const existing = db.prepare('SELECT * FROM workflows WHERE id = ?').get(workflowId);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }

    const updates: string[] = [];
    const values: unknown[] = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (nodes !== undefined) {
      updates.push('nodes = ?');
      values.push(JSON.stringify(nodes));
    }
    if (edges !== undefined) {
      updates.push('edges = ?');
      values.push(JSON.stringify(edges));
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }

    updates.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(workflowId);

    db.prepare(`UPDATE workflows SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    const row = db.prepare('SELECT * FROM workflows WHERE id = ?').get(workflowId);
    const workflow = parseWorkflow(row as any);
    
    res.json({ success: true, data: workflow });
  } catch (error) {
    console.error('Error updating workflow:', error);
    res.status(500).json({ success: false, error: 'Failed to update workflow' });
  }
});

// DELETE /api/workflows/:id - Delete a workflow
router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM workflows WHERE id = ?').run(req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting workflow:', error);
    res.status(500).json({ success: false, error: 'Failed to delete workflow' });
  }
});

// POST /api/workflows/:id/run - Run a workflow
router.post('/:id/run', async (req, res) => {
  try {
    const workflowId = req.params.id;
    const { inputs } = req.body || {};

    const row = db.prepare('SELECT * FROM workflows WHERE id = ?').get(workflowId);
    if (!row) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }

    const workflow = parseWorkflow(row as any);
    const engine = new ExecutionEngine(workflow);

    // Run the workflow
    const execution = await engine.run(inputs || {});

    res.json({ success: true, data: execution });
  } catch (error) {
    console.error('Error running workflow:', error);
    res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Failed to run workflow' });
  }
});

// GET /api/workflows/:id/executions - Get executions for a workflow
router.get('/:id/executions', (req, res) => {
  try {
    const workflowId = req.params.id;
    
    const rows = db.prepare(`
      SELECT * FROM executions 
      WHERE workflow_id = ? 
      ORDER BY started_at DESC
    `).all(workflowId) as any[];

    const executions: Execution[] = rows.map(parseExecution);
    
    res.json({ success: true, data: executions });
  } catch (error) {
    console.error('Error getting executions:', error);
    res.status(500).json({ success: false, error: 'Failed to get executions' });
  }
});

// GET /api/executions/:id - Get a specific execution with steps
router.get('/executions/:id', (req, res) => {
  try {
    const executionId = req.params.id;
    
    const execRow = db.prepare('SELECT * FROM executions WHERE id = ?').get(executionId) as any;
    if (!execRow) {
      return res.status(404).json({ success: false, error: 'Execution not found' });
    }

    const stepRows = db.prepare(`
      SELECT * FROM execution_steps 
      WHERE execution_id = ? 
      ORDER BY started_at ASC
    `).all(executionId) as any[];

    const execution: Execution = {
      ...parseExecution(execRow),
      steps: stepRows.map(parseExecutionStep),
    };
    
    res.json({ success: true, data: execution });
  } catch (error) {
    console.error('Error getting execution:', error);
    res.status(500).json({ success: false, error: 'Failed to get execution' });
  }
});

export default router;
