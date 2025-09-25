const ProcessModel = require('../models/processModel');
const blockchain = require('../models/blockchain');

class ProcessController {
  static async getAllProcesses(req, res) {
    try {
      const result = await ProcessModel.getAll();
      
      if (!result.success) {
        return res.status(500).json({
          error: 'Failed to retrieve processes',
          message: result.error
        });
      }

      res.status(200).json({
        success: true,
        data: result.processes,
        count: result.processes.length
      });
    } catch (error) {
      console.error('Error in getAllProcesses:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  static async getProcessById(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(id)) {
        return res.status(400).json({
          error: 'Invalid process ID',
          message: 'Process ID must be a valid number'
        });
      }

      const result = await ProcessModel.getById(parseInt(id));
      
      if (!result.success) {
        return res.status(404).json({
          error: 'Process not found',
          message: result.error
        });
      }

      res.status(200).json({
        success: true,
        data: result.process
      });
    } catch (error) {
      console.error('Error in getProcessById:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  static async createProcess(req, res) {
    try {
      const { name, description } = req.body;
      
      if (!name) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Process name is required'
        });
      }

      const result = await ProcessModel.create(name, description);
      
      if (!result.success) {
        return res.status(500).json({
          error: 'Failed to create process',
          message: result.error
        });
      }

      res.status(201).json({
        success: true,
        data: result.process,
        message: 'Process created successfully'
      });
    } catch (error) {
      console.error('Error in createProcess:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  static async updateProcess(req, res) {
    try {
      const { id } = req.params;
      const { name, description, status } = req.body;
      
      if (!id || isNaN(id)) {
        return res.status(400).json({
          error: 'Invalid process ID',
          message: 'Process ID must be a valid number'
        });
      }

      if (!name) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Process name is required'
        });
      }

      const validStatuses = ['active', 'inactive', 'completed'];
      if (status && !validStatuses.includes(status)) {
        return res.status(400).json({
          error: 'Validation error',
          message: `Status must be one of: ${validStatuses.join(', ')}`
        });
      }

      const result = await ProcessModel.update(parseInt(id), name, description, status || 'active');
      
      if (!result.success) {
        return res.status(404).json({
          error: 'Process not found',
          message: result.error
        });
      }

      res.status(200).json({
        success: true,
        data: result.process,
        message: 'Process updated successfully'
      });
    } catch (error) {
      console.error('Error in updateProcess:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  static async deleteProcess(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(id)) {
        return res.status(400).json({
          error: 'Invalid process ID',
          message: 'Process ID must be a valid number'
        });
      }

      const result = await ProcessModel.delete(parseInt(id));
      
      if (!result.success) {
        return res.status(404).json({
          error: 'Process not found',
          message: result.error
        });
      }

      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error('Error in deleteProcess:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  static async addStep(req, res) {
    try {
      const { id } = req.params;
      const { step_number, step_name, description } = req.body;
      
      if (!id || isNaN(id)) {
        return res.status(400).json({
          error: 'Invalid process ID',
          message: 'Process ID must be a valid number'
        });
      }

      if (!step_number || !step_name) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Step number and step name are required'
        });
      }

      if (isNaN(step_number)) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Step number must be a valid number'
        });
      }

      const result = await ProcessModel.addStep(
        parseInt(id),
        parseInt(step_number),
        step_name,
        description
      );
      
      if (!result.success) {
        return res.status(400).json({
          error: 'Failed to add step',
          message: result.error
        });
      }

      res.status(201).json({
        success: true,
        data: result.step,
        message: 'Step added successfully'
      });
    } catch (error) {
      console.error('Error in addStep:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  static async updateStepStatus(req, res) {
    try {
      const { stepId } = req.params;
      const { status } = req.body;
      
      if (!stepId || isNaN(stepId)) {
        return res.status(400).json({
          error: 'Invalid step ID',
          message: 'Step ID must be a valid number'
        });
      }

      if (!status) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Status is required'
        });
      }

      const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          error: 'Validation error',
          message: `Status must be one of: ${validStatuses.join(', ')}`
        });
      }

      const result = await ProcessModel.updateStepStatus(parseInt(stepId), status);
      
      if (!result.success) {
        return res.status(404).json({
          error: 'Step not found',
          message: result.error
        });
      }

      res.status(200).json({
        success: true,
        data: result.step,
        message: 'Step status updated successfully'
      });
    } catch (error) {
      console.error('Error in updateStepStatus:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  static async getProcessHistory(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(id)) {
        return res.status(400).json({
          error: 'Invalid process ID',
          message: 'Process ID must be a valid number'
        });
      }

      const result = await ProcessModel.getProcessHistory(parseInt(id));
      
      if (!result.success) {
        return res.status(500).json({
          error: 'Failed to retrieve process history',
          message: result.error
        });
      }

      res.status(200).json({
        success: true,
        data: result.chain,
        count: result.chain.length
      });
    } catch (error) {
      console.error('Error in getProcessHistory:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  static async validateBlockchain(req, res) {
    try {
      const result = await blockchain.validateChain();
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Error in validateBlockchain:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }
}

module.exports = ProcessController;