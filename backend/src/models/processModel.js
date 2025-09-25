const { pool } = require('../config/database');
const blockchain = require('./blockchain');

class ProcessModel {
  static async create(name, description) {
    try {
      const result = await pool.query(`
        INSERT INTO business_processes (name, description)
        VALUES ($1, $2)
        RETURNING *
      `, [name, description]);

      const process = result.rows[0];

      await blockchain.createBlock(
        process.id,
        null,
        'CREATE_PROCESS',
        null,
        {
          process_id: process.id,
          name: process.name,
          description: process.description,
          status: process.status
        }
      );

      return { success: true, process };
    } catch (error) {
      console.error('Error creating process:', error);
      return { success: false, error: error.message };
    }
  }

  static async getAll() {
    try {
      const result = await pool.query(`
        SELECT bp.*, 
               COUNT(ps.id) as total_steps,
               COUNT(CASE WHEN ps.status = 'completed' THEN 1 END) as completed_steps
        FROM business_processes bp
        LEFT JOIN process_steps ps ON bp.id = ps.process_id
        GROUP BY bp.id
        ORDER BY bp.created_at DESC
      `);

      return { success: true, processes: result.rows };
    } catch (error) {
      console.error('Error getting processes:', error);
      return { success: false, error: error.message };
    }
  }

  static async getById(id) {
    try {
      const processResult = await pool.query(`
        SELECT * FROM business_processes WHERE id = $1
      `, [id]);

      if (processResult.rows.length === 0) {
        return { success: false, error: 'Process not found' };
      }

      const stepsResult = await pool.query(`
        SELECT * FROM process_steps 
        WHERE process_id = $1 
        ORDER BY step_number ASC
      `, [id]);

      const process = processResult.rows[0];
      process.steps = stepsResult.rows;

      return { success: true, process };
    } catch (error) {
      console.error('Error getting process:', error);
      return { success: false, error: error.message };
    }
  }

  // Update a business process
  static async update(id, name, description, status) {
    try {
      const currentResult = await pool.query('SELECT * FROM business_processes WHERE id = $1', [id]);
      
      if (currentResult.rows.length === 0) {
        return { success: false, error: 'Process not found' };
      }

      const previousData = currentResult.rows[0];

      const result = await pool.query(`
        UPDATE business_processes 
        SET name = $1, description = $2, status = $3, updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING *
      `, [name, description, status, id]);

      const updatedProcess = result.rows[0];

      await blockchain.createBlock(
        id,
        null,
        'UPDATE_PROCESS',
        previousData,
        updatedProcess
      );

      return { success: true, process: updatedProcess };
    } catch (error) {
      console.error('Error updating process:', error);
      return { success: false, error: error.message };
    }
  }

  static async delete(id) {
    try {
      const currentResult = await pool.query('SELECT * FROM business_processes WHERE id = $1', [id]);
      
      if (currentResult.rows.length === 0) {
        return { success: false, error: 'Process not found' };
      }

      const processData = currentResult.rows[0];

      await blockchain.createBlock(
        id,
        null,
        'DELETE_PROCESS',
        processData,
        null
      );

      await pool.query('DELETE FROM business_processes WHERE id = $1', [id]);

      return { success: true, message: 'Process deleted successfully' };
    } catch (error) {
      console.error('Error deleting process:', error);
      return { success: false, error: error.message };
    }
  }

  static async addStep(processId, stepNumber, stepName, description) {
    try {
      const processCheck = await pool.query('SELECT id FROM business_processes WHERE id = $1', [processId]);
      if (processCheck.rows.length === 0) {
        return { success: false, error: 'Process not found' };
      }

      const result = await pool.query(`
        INSERT INTO process_steps (process_id, step_number, step_name, description)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `, [processId, stepNumber, stepName, description]);

      const step = result.rows[0];

      await blockchain.createBlock(
        processId,
        step.id,
        'CREATE_STEP',
        null,
        {
          step_id: step.id,
          process_id: processId,
          step_number: stepNumber,
          step_name: stepName,
          description: description,
          status: step.status
        }
      );

      return { success: true, step };
    } catch (error) {
      console.error('Error adding step:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateStepStatus(stepId, status) {
    try {
      const currentResult = await pool.query('SELECT * FROM process_steps WHERE id = $1', [stepId]);
      
      if (currentResult.rows.length === 0) {
        return { success: false, error: 'Step not found' };
      }

      const previousData = currentResult.rows[0];

      const result = await pool.query(`
        UPDATE process_steps 
        SET status = $1, 
            completed_at = CASE WHEN $1 = 'completed' THEN CURRENT_TIMESTAMP ELSE NULL END,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `, [status, stepId]);

      const updatedStep = result.rows[0];

      await blockchain.createBlock(
        updatedStep.process_id,
        stepId,
        'UPDATE_STEP_STATUS',
        previousData,
        updatedStep
      );

      return { success: true, step: updatedStep };
    } catch (error) {
      console.error('Error updating step status:', error);
      return { success: false, error: error.message };
    }
  }

  static async getProcessHistory(processId) {
    try {
      const result = await blockchain.getProcessChain(processId);
      return result;
    } catch (error) {
      console.error('Error getting process history:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = ProcessModel;